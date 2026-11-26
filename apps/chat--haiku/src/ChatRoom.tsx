import { Effect, Option, Schedule, Schema, Stream } from "effect"
import { Events, For, Handle, Reactive, Show, UiState, compose, withEffectProps } from "spar"
import { ChatStore } from "./ChatStore.ts"
import { ChatServer } from "./server/ChatServer.ts"

const scrollSoon = (end: Handle.Handle) =>
  Effect.andThen(Effect.sleep("16 millis"), Handle.scrollIntoView(end))

const scrollWhenShown = (end: Handle.Handle) =>
  Effect.andThen(
    Effect.repeat(Handle.measure(end), {
      until: Option.isSome,
      schedule: Schedule.spaced("5 millis"),
    }),
    Handle.scrollIntoView(end),
  )

const withChat = withEffectProps(
  Effect.fnUntraced(function* () {
    const store = yield* ChatStore
    const server = yield* ChatServer
    const draft = yield* UiState.make("draft", Schema.String, "")
    const pinned = yield* UiState.make("pinned", Schema.Boolean, true)
    const field = yield* Handle.make
    const log = yield* Handle.make
    const end = yield* Handle.make

    yield* store.commands.recovered()

    const deliver = (id: number, text: string) =>
      Effect.flatMap(server.send(text), (ok) => store.commands.settled({ id, ok }))

    const atBottom = Effect.gen(function* () {
      const viewport = yield* Handle.measure(log)
      const last = yield* Handle.measure(end)

      return Option.match(viewport, {
        onNone: () => false,
        onSome: (box) =>
          Option.match(last, {
            onNone: () => false,
            onSome: (at) => at.y - (box.y + box.height) <= 40,
          }),
      })
    })

    yield* Effect.forkDetach(scrollWhenShown(end))

    yield* Effect.forkDetach(
      Stream.runForEach(server.incoming, (incoming) =>
        Effect.gen(function* () {
          const wasAtBottom = yield* pinned.get
          yield* store.commands.received(incoming)
          if (wasAtBottom) {
            yield* Effect.forkDetach(scrollSoon(end))
          }
        }),
      ),
    )

    const send = Effect.gen(function* () {
      const text = (yield* draft.get).trim()
      if (text.length === 0) return

      const id = yield* store.select.nextId.get
      yield* store.commands.sent({ id, text })
      yield* UiState.set(draft, "")
      yield* Handle.focus(field)
      yield* Effect.forkDetach(scrollSoon(end))
      yield* Effect.forkDetach(deliver(id, text))
    })

    const retry = (key: string) =>
      Effect.gen(function* () {
        const id = Number(key)
        const all = yield* store.select.messages.get
        const message = all.find((item) => item.id === id)
        if (message !== undefined) {
          yield* store.commands.retried(id)
          yield* Effect.forkDetach(deliver(id, message.text))
        }
      })

    const onScroll = Effect.gen(function* () {
      const nearEnd = yield* atBottom
      yield* UiState.set(pinned, nearEnd)
    })

    return {
      messages: store.select.messages,
      draft,
      field,
      log,
      end,
      onDraft: (typed: string) => UiState.set(draft, typed),
      onSend: send,
      onRetry: retry,
      onScroll,
    }
  }),
)

export const ChatRoom = compose(withChat)((props) => (
  <main class="chat">
    <h1>Chat room</h1>
    <div
      role="log"
      aria-label="Messages"
      class="messages"
      ref={props.log}
      onScroll={props.onScroll}
    >
      <ul>
        <For each={props.messages} by={(message) => String(message.id)}>
          {(item, key) => (
            <li class="message">
              <strong>{Reactive.map(item, (message) => message.author)}</strong>
              <span>{Reactive.map(item, (message) => message.text)}</span>
              <span class="status">{Reactive.map(item, (message) => message.status)}</span>
              <Show when={Reactive.map(item, (message) => message.status === "Failed")}>
                <button type="button" onClick={() => props.onRetry(key)}>
                  Retry
                </button>
              </Show>
            </li>
          )}
        </For>
      </ul>
      <div ref={props.end} />
    </div>
    <form aria-label="Send message" onSubmit={Events.prevent(props.onSend)}>
      <label>
        Message{" "}
        <input
          type="text"
          ref={props.field}
          value={props.draft}
          onInput={(event) => props.onDraft(event.currentTarget.value)}
        />
      </label>
      <button type="submit">Send</button>
    </form>
  </main>
))
