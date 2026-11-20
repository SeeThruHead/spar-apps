import { Effect, Option, Schema, Stream, pipe } from "effect"
import { SubmitButton, TextField } from "@spar/ui"
import {
  Events,
  Form,
  Handle,
  Props,
  Reactive,
  Show,
  UiState,
  compose,
  withProps,
} from "spar"
import { ChatStore, Message, Status } from "./ChatStore.ts"
import { ChatServer } from "./server/ChatServer.ts"

const KEY = "chat-room.v1"

const Draft = Schema.Struct({ text: Schema.String })

const statusWord = (status: Status | null): string =>
  status === null ? "" : status === "sending" ? "Sending" : status === "sent" ? "Sent" : "Failed"

const settle = (message: Message): Message =>
  message.status === "sending" ? { ...message, status: "failed" } : message

const isAtEnd = (element: HTMLElement): boolean =>
  element.scrollHeight - element.scrollTop - element.clientHeight <= 40

const decodeSaved = (raw: string): Option.Option<ReadonlyArray<Message>> => {
  try {
    return Schema.decodeUnknownOption(Schema.Array(Message))(JSON.parse(raw))
  } catch {
    return Option.none()
  }
}

const withRetry = Effect.fnUntraced(function* (props: {
  readonly message: Reactive.Reactive<Message>
}) {
  const store = yield* ChatStore
  const now = yield* props.message.get

  return { onRetry: store.commands.retried({ id: now.id, text: now.text }) }
})

const MessageRow = compose(
  withProps({ message: Props.Reactive(Message) }),
  withRetry,
)((props) => (
  <li>
    <span class="author">{Reactive.map(props.message, (now) => now.author)}</span>{" "}
    <span class="text">{Reactive.map(props.message, (now) => now.text)}</span>
    <Show when={Reactive.map(props.message, (now) => now.status !== null)}>
      <span class="status">{Reactive.map(props.message, (now) => statusWord(now.status))}</span>
    </Show>
    <Show when={Reactive.map(props.message, (now) => now.status === "failed")}>
      <button type="button" onClick={props.onRetry}>
        Retry
      </button>
    </Show>
  </li>
))

const withChat = Effect.fnUntraced(function* () {
  const store = yield* ChatStore
  const server = yield* ChatServer
  const end = yield* Handle.make
  const atBottom = yield* UiState.make("atBottom", Schema.Boolean, true)
  const form = yield* Form.make(Draft, { text: "" })
  const messages = store.select.messages

  const saved = yield* Effect.sync(() => Option.fromNullishOr(localStorage.getItem(KEY)))

  yield* Option.match(Option.flatMap(saved, decodeSaved), {
    onNone: () => Effect.void,
    onSome: (list) => store.commands.restored(list.map(settle)),
  })

  yield* Effect.forkScoped(
    Stream.runForEach(messages.changes, (list) =>
      Effect.sync(() => localStorage.setItem(KEY, JSON.stringify(list))),
    ),
  )

  yield* Effect.forkScoped(Handle.scrollIntoView(end))

  yield* Effect.forkScoped(
    Effect.forever(
      Effect.flatMap(server.incoming, (incoming) =>
        Effect.gen(function* () {
          const wasAtBottom = yield* atBottom.get

          yield* store.commands.received(incoming)
          yield* (wasAtBottom ? Handle.scrollIntoView(end) : Effect.void)
        }),
      ),
    ),
  )

  const sendTyped = Effect.fnUntraced(function* (typed: string) {
    const message = typed.trim()

    if (message === "") return

    yield* form.reset
    yield* store.commands.sendRequested({ id: crypto.randomUUID(), text: message })
    yield* Handle.scrollIntoView(end)
  })

  const rows = yield* pipe(
    messages,
    Reactive.mapBy(
      (message: Message) => message.id,
      MessageRow,
      (message) => ({ message }),
    ),
  )

  return {
    rows,
    atBottom,
    end,
    field: form.field("text"),
    busy: form.submitting,
    onSubmit: form.submit(({ text }) => sendTyped(text)),
  }
})

export const Chat = compose(withChat)((props) => (
  <main class="chat">
    <h1>Chat room</h1>
    <div
      role="log"
      aria-label="Messages"
      class="log"
      onScroll={(event) => UiState.set(props.atBottom, isAtEnd(event.currentTarget))}
    >
      <ul>{props.rows}</ul>
      <div ref={props.end} />
    </div>
    <form aria-label="Send message" class="composer" onSubmit={Events.prevent(props.onSubmit)}>
      <TextField
        id="message"
        label="Message"
        hint="Press Enter to send"
        type="text"
        field={props.field}
      />
      <SubmitButton label="Send" busy={props.busy} />
    </form>
  </main>
))
