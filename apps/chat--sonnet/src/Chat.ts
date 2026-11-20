import { Effect, Schema, Stream, pipe } from "effect"
import { Form, Handle, Props, Reactive, UiState, View } from "spar"
import { ChatView, MessageRowView, RetryButtonView } from "./ChatView.tsx"
import { afterPaint, freshId } from "./ids.ts"
import { MessageStore } from "./MessageStore.ts"
import { Message, save } from "./saved.ts"
import { Server } from "./server/Server.ts"

const Draft = Schema.Struct({
  text: Schema.String.check(
    Schema.makeFilter((text) => text.trim().length > 0 || "Write a message"),
  ),
})

const RetryButton = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const store = yield* MessageStore

    return { onRetry: store.commands.retried({ id }) }
  }),
)(RetryButtonView)

const MessageRow = View.taking(
  { id: Schema.String, message: Props.Reactive(Message) },
  Effect.fnUntraced(function* ({ id, message }) {
    const failed = Reactive.map(message, (now) => now.status === "Failed")

    return {
      author: Reactive.map(message, (now) => now.author),
      text: Reactive.map(message, (now) => now.text),
      status: Reactive.map(message, (now) => now.status ?? ""),
      retry: yield* pipe(failed, Reactive.when(RetryButton, { id })),
    }
  }),
)(MessageRowView)

export const Chat = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* MessageStore
    const server = yield* Server
    const form = yield* Form.make(Draft, { text: "" })
    const atBottom = yield* UiState.make("atBottom", Schema.Boolean, true)
    const end = yield* Handle.make
    const input = yield* Handle.make

    const scrollToEnd = Effect.ignore(Handle.scrollIntoView(end))
    const focusInput = Effect.ignore(Handle.focus(input))

    const rows = yield* pipe(
      store.select.messages,
      Reactive.mapBy(
        (message: Message) => message.id,
        MessageRow,
        (message, id) => ({ id, message }),
      ),
    )

    const watched = yield* Reactive.zip(store.select.messages, atBottom)

    yield* Effect.forkScoped(
      Stream.runForEach(watched.changes, ([, bottom]) =>
        bottom ? afterPaint(scrollToEnd) : Effect.void,
      ),
    )

    yield* Effect.forkScoped(
      Stream.runForEach(Stream.drop(store.select.messages.changes, 1), save),
    )

    yield* Effect.forkScoped(
      Effect.forever(
        Effect.flatMap(server.incoming, (message) =>
          Effect.flatMap(freshId, (id) =>
            store.commands.received({ id, author: message.author, text: message.text }),
          ),
        ),
      ),
    )

    return {
      rows,
      end,
      input,
      field: form.field("text"),
      onScrolled: (bottom: boolean) => UiState.set(atBottom, bottom),
      onSubmit: form.submitThen(
        ({ text }) =>
          Effect.andThen(
            Effect.flatMap(freshId, (id) => store.commands.submitted({ id, text: text.trim() })),
            Effect.andThen(focusInput, afterPaint(scrollToEnd)),
          ),
        form.reset,
      ),
    }
  }),
)(ChatView)
