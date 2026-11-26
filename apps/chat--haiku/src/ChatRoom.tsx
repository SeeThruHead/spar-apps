import { Effect, Option, Schema } from "effect"
import {
  Events,
  For,
  Form,
  Handle,
  Reactive,
  Show,
  compose,
  withEffect,
  withEffectProps,
  withHandlers,
  withStore,
} from "spar"
import { ChatStore } from "./ChatStore.ts"
import { ChatServer } from "./server/ChatServer.ts"

const Draft = Schema.Struct({
  text: Schema.String.check(
    Schema.makeFilter((text) => text.trim().length > 0 || "Write a message"),
  ),
})

const withRefs = () => Effect.all({ log: Handle.make, end: Handle.make, input: Handle.make })

const atBottom = (log: Handle.Handle, end: Handle.Handle) =>
  Effect.map(Effect.all([Handle.measure(log), Handle.measure(end)]), ([frame, tail]) =>
    Option.match(frame, {
      onNone: () => true,
      onSome: (box) =>
        Option.match(tail, {
          onNone: () => true,
          onSome: (marker) => marker.y + marker.height - box.y - box.height <= 40,
        }),
    }),
  )

const scrollToEnd = (end: Handle.Handle) =>
  Effect.andThen(Effect.yieldNow, Handle.scrollIntoView(end))

export const ChatRoom = compose(
  withStore(ChatStore, (store) => ({
    messages: store.select.messages,
    nextId: store.select.nextId,
    added: store.commands.added,
    received: store.commands.received,
    restored: store.commands.restored(),
    retried: store.commands.retried,
    sent: store.tasks.sent,
  })),
  withRefs,
  withHandlers((props) => ({
    onAdd: (text: string) =>
      Effect.gen(function* () {
        const id = yield* props.nextId.get

        yield* props.added({ id, text })
        yield* props.sent({ id, text })
        yield* Handle.focus(props.input)
        yield* scrollToEnd(props.end)
      }),
    retry: (id: string) =>
      Effect.gen(function* () {
        const all = yield* props.messages.get
        const found = all.find((message) => message.id === id)

        if (found === undefined) return

        yield* props.retried(id)
        yield* props.sent({ id, text: found.text })
      }),
  })),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const form = yield* Form.make(Draft, { text: "" })

      return {
        field: form.field("text"),
        onSubmit: form.submitThen(({ text }) => props.onAdd(text.trim()), form.reset),
      }
    }),
  ),
  withEffect((props) =>
    Effect.gen(function* () {
      const server = yield* ChatServer

      yield* props.restored
      yield* scrollToEnd(props.end)

      return yield* Effect.forever(
        Effect.gen(function* () {
          const message = yield* server.incoming
          const bottom = yield* atBottom(props.log, props.end)

          yield* props.received(message)

          if (bottom) yield* scrollToEnd(props.end)
        }),
      )
    }),
  ),
)((props) => (
  <main class="chat">
    <h1>Chat room</h1>
    <div class="log" role="log" aria-label="Messages" ref={props.log}>
      <ul>
        <For each={props.messages} by={(message) => message.id}>
          {(item, key) => (
            <li>
              <span class="author">{Reactive.map(item, (message) => message.author)}</span>
              <span class="text">{Reactive.map(item, (message) => message.text)}</span>
              <Show when={Reactive.map(item, (message) => message.own)}>
                <span class="status">{Reactive.map(item, (message) => message.status ?? "")}</span>
              </Show>
              <Show when={Reactive.map(item, (message) => message.status === "Failed")}>
                <button type="button" onClick={props.retry(key)}>
                  Retry
                </button>
              </Show>
            </li>
          )}
        </For>
      </ul>
      <div class="end" aria-hidden="true" ref={props.end} />
    </div>
    <form aria-label="Send message" onSubmit={Events.prevent(props.onSubmit)}>
      <label>
        Message
        <input type="text" autocomplete="off" {...Form.text(props.field)} ref={props.input} />
      </label>
      <button type="submit">Send</button>
    </form>
  </main>
))
