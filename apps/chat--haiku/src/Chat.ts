import { Effect, Option, Schema, Stream, pipe } from "effect"
import { Form, Handle, Props, Reactive, View } from "spar"
import { ChatStore, Message, readSaved, saveMessages } from "./ChatStore.ts"
import { ChatView, MessageRowView, RetryView } from "./ChatView.tsx"
import { ChatServer, type Incoming } from "./server/ChatServer.ts"

const Draft = Schema.Struct({ text: Schema.String })

const RetryButton = View.taking({ onRetry: Props.Action }, (outer) =>
  Effect.succeed({ onRetry: outer.onRetry }),
)(RetryView)

const MessageRow = View.taking(
  { message: Props.Reactive(Message), id: Schema.String },
  Effect.fnUntraced(function* ({ message, id }) {
    const store = yield* ChatStore
    const retry = yield* pipe(
      Reactive.map(message, (current) => current.status === "Failed"),
      Reactive.when(RetryButton, { onRetry: store.commands.retried(id) }),
    )

    return {
      author: Reactive.map(message, (current) => current.author),
      text: Reactive.map(message, (current) => current.text),
      status: Reactive.map(message, (current) => current.status ?? ""),
      retry,
    }
  }),
)(MessageRowView)

export const Chat = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ChatStore
    const server = yield* ChatServer
    const form = yield* Form.make(Draft, { text: "" })
    const log = yield* Handle.make
    const end = yield* Handle.make
    const input = yield* Handle.make

    yield* Option.match(readSaved(), {
      onNone: () => Effect.void,
      onSome: (messages) => store.commands.restored(messages),
    })
    yield* Effect.forkScoped(Stream.runForEach(store.select.messages.changes, saveMessages))

    const arrived = (incoming: Incoming) =>
      Effect.gen(function* () {
        const box = yield* Handle.measure(log)
        const tail = yield* Handle.measure(end)
        const nearEnd = Option.match(tail, {
          onNone: () => false,
          onSome: (tailBox) =>
            Option.match(box, {
              onNone: () => false,
              onSome: (logBox) =>
                tailBox.top + tailBox.height - (logBox.top + logBox.height) <= 40,
            }),
        })

        yield* store.commands.received(incoming)
        if (nearEnd) yield* Handle.scrollIntoView(end)
      })

    yield* Effect.forkScoped(Effect.forever(Effect.flatMap(server.nextIncoming, arrived)))
    yield* Effect.forkScoped(Effect.andThen(Effect.sleep("1 millis"), Handle.scrollIntoView(end)))

    return {
      log,
      end,
      input,
      field: form.field("text"),
      messages: yield* pipe(
        store.select.messages,
        Reactive.mapBy(
          (message: Message) => message.id,
          MessageRow,
          (message, id) => ({ message, id }),
        ),
      ),
      onSubmit: form.submit(({ text }) =>
        Effect.gen(function* () {
          const trimmed = text.trim()

          if (trimmed === "") return

          const id = yield* Effect.sync(() => `own-${Date.now()}-${Math.random()}`)

          yield* store.commands.sent({ id, text: trimmed })
          yield* form.reset
          yield* Handle.focus(input)
          yield* Handle.scrollIntoView(end)
        }),
      ),
    }
  }),
)(ChatView)
