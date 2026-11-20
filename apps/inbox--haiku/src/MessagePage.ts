import { Effect, Schema, Stream, pipe } from "effect"
import { Reactive, Router, View } from "spar"
import { MailStore } from "./MailStore.ts"
import {
  FoundMessageView,
  LoadingMessageView,
  MessagePageView,
  MissingMessageView,
} from "./MessagePageView.tsx"
import { MessageQuery } from "./Queries.ts"
import { home } from "./routes.ts"

export const MessagePage = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const store = yield* MailStore
    const router = yield* Router.Router
    const message = yield* MessageQuery.ask(id)
    const answer = yield* Reactive.zip(message.status, message.value)

    yield* Effect.forkScoped(
      Stream.runForEach(message.value.changes, (found) =>
        found !== null && !found.read ? store.commands.opened(found.id) : Effect.void,
      ),
    )

    const loading = yield* pipe(
      Reactive.map(answer, ([status]) => status !== "loaded"),
      Reactive.when(LoadingMessageView, {}),
    )
    const missing = yield* pipe(
      Reactive.map(answer, ([status, found]) => status === "loaded" && found === null),
      Reactive.when(MissingMessageView, {}),
    )
    const found = yield* pipe(
      Reactive.map(answer, ([status, now]) => status === "loaded" && now !== null),
      Reactive.when(FoundMessageView, {
        subject: Reactive.map(message.value, (now) => now?.subject ?? ""),
        from: Reactive.map(message.value, (now) => `From: ${now?.from ?? ""}`),
        body: Reactive.map(message.value, (now) => now?.body ?? ""),
      }),
    )

    return { back: router.link(home, {}), loading, missing, found }
  }),
)(MessagePageView)
