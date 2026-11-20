import { Effect, Schema, Stream } from "effect"
import {
  Events,
  For,
  Form,
  Handle,
  Props,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withProps,
  withStore,
} from "spar"
import { ChatStore, Message, saveMessages } from "./ChatStore.ts"
import { ChatServer } from "./server/ChatServer.ts"

// The log counts as at the bottom when it is within 40 px of its end.
const nearEnd = (element: {
  readonly scrollHeight: number
  readonly scrollTop: number
  readonly clientHeight: number
}): boolean => element.scrollHeight - element.scrollTop - element.clientHeight <= 40

const withLog = Effect.fnUntraced(function* () {
  const end = yield* Handle.make
  const atEnd = yield* UiState.make("atEnd", Schema.Boolean, true)

  return {
    end,
    atEnd,
    onScrolled: (near: boolean) => UiState.set(atEnd, near),
  }
})

const Draft = Schema.Struct({ text: Schema.String })

const withDraft = Effect.fnUntraced(function* (props: { readonly end: Handle.Handle }) {
  const store = yield* ChatStore
  const form = yield* Form.make(Draft, { text: "" })
  const input = yield* Handle.make

  const post = Effect.fnUntraced(function* (text: string) {
    if (text === "") return

    const id = yield* store.select.total.get

    yield* store.commands.posted({ id, text })
    yield* Handle.scrollIntoView(props.end)
  })

  return {
    field: form.field("text"),
    input,
    onSubmit: form.submitThen(
      ({ text }) => post(text.trim()),
      form.reset,
    ),
  }
})

const withSync = withEffect(
  (props: {
    readonly messages: Reactive.Reactive<ReadonlyArray<Message>>
    readonly atEnd: Reactive.Reactive<boolean>
    readonly end: Handle.Handle
  }) =>
    Effect.gen(function* () {
      const store = yield* ChatStore
      const server = yield* ChatServer

      const arriving = Effect.gen(function* () {
        const incoming = yield* server.incoming
        const wasAtEnd = yield* props.atEnd.get

        yield* store.commands.arrived(incoming)

        if (wasAtEnd) yield* Handle.scrollIntoView(props.end)
      })

      yield* Effect.forkScoped(
        Stream.runForEach(props.messages.changes, (list) =>
          Effect.sync(() => saveMessages(list)),
        ),
      )
      yield* Effect.forkScoped(Effect.forever(arriving))

      yield* Handle.scrollIntoView(props.end)
    }),
)

const withRetry = Effect.fnUntraced(function* (props: {
  readonly message: Reactive.Reactive<Message>
}) {
  const store = yield* ChatStore

  return {
    onRetry: Effect.flatMap(props.message.get, (now) =>
      store.commands.retried({ id: now.id, text: now.text }),
    ),
  }
})

const MessageRow = compose(
  withProps({ message: Props.Reactive(Message) }),
  withRetry,
)((props) => (
  <li class="message">
    <strong>{Reactive.map(props.message, (now) => now.author)}</strong>{" "}
    <span>{Reactive.map(props.message, (now) => now.text)}</span>{" "}
    <Show when={Reactive.map(props.message, (now) => now.status !== null)}>
      <small>{Reactive.map(props.message, (now) => now.status ?? "")}</small>
    </Show>{" "}
    <Show when={Reactive.map(props.message, (now) => now.status === "Failed")}>
      <button type="button" onClick={props.onRetry}>
        Retry
      </button>
    </Show>
  </li>
))

export const Room = compose(
  withStore(ChatStore, (store) => ({ messages: store.select.messages })),
  withLog,
  withDraft,
  withSync,
)((props) => (
  <main class="room">
    <h1>Chat room</h1>
    <div
      class="log"
      role="log"
      aria-label="Messages"
      onScroll={(event) => props.onScrolled(nearEnd(event.currentTarget))}
    >
      <ul>
        <For each={props.messages} by={(message) => String(message.id)}>
          {(message) => <MessageRow message={message} />}
        </For>
      </ul>
      <div ref={props.end} />
    </div>
    <form aria-label="Send message" onSubmit={Events.prevent(props.onSubmit)}>
      <input type="text" aria-label="Message" {...Form.text(props.field)} ref={props.input} />
      <button type="submit">Send</button>
    </form>
  </main>
))
