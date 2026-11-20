import { Effect, Schema, Stream, pipe } from "effect"
import { Props, Reactive, Router, View } from "spar"
import { Message } from "./api.ts"
import { MailStore } from "./MailStore.ts"
import { MessageBodyView, MessagePageView, MissingMessageView } from "./MessagePageView.tsx"
import { MessageQuery } from "./queries.ts"
import { home } from "./routes.ts"

const blank: Message = { id: 0, from: "", subject: "", body: "", folder: "Inbox", read: false }

const MessageBody = View.taking(
  { message: Props.Reactive(Message) },
  ({ message }) =>
    Effect.succeed({
      subject: Reactive.map(message, (now) => now.subject),
      from: Reactive.map(message, (now) => `From: ${now.from}`),
      body: Reactive.map(message, (now) => now.body),
    }),
)(MessageBodyView)

const MissingMessage = View.connect(() => Effect.succeed({}))(MissingMessageView)

export const MessagePage = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const store = yield* MailStore
    const router = yield* Router.Router
    const found = yield* MessageQuery.ask(id)

    yield* Effect.forkScoped(
      Stream.runForEach(found.value.changes, (value) => {
        const message = value?.[0]

        return message === undefined || message.read
          ? Effect.void
          : Effect.ignore(store.commands.readMarked({ id: message.id }))
      }),
    )

    return {
      back: router.link(home, {}),
      loading: Reactive.map(found.value, (value) => (value === null ? "Loading message" : "")),
      found: yield* pipe(
        Reactive.map(found.value, (value) => value !== null && value.length > 0),
        Reactive.when(MessageBody, {
          message: Reactive.map(found.value, (value) => value?.[0] ?? blank),
        }),
      ),
      missing: yield* pipe(
        Reactive.map(found.value, (value) => value !== null && value.length === 0),
        Reactive.when(MissingMessage, {}),
      ),
    }
  }),
)(MessagePageView)
