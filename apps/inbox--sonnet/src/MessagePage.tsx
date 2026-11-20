import { Effect, Schema, Stream } from "effect"
import { Reactive, Router, Show, compose, withProps, withStore } from "spar"
import { MailStore } from "./MailStore.ts"
import { ListQuery, MessageQuery } from "./Queries.ts"
import { home } from "./routes.ts"

const withMessage = Effect.fnUntraced(function* (props: { readonly id: string }) {
  const store = yield* MailStore
  const message = yield* MessageQuery.ask(props.id)
  const listed = yield* ListQuery.read()
  const marked = yield* store.select.marked.get
  const known = listed?.find((entry) => entry.id === props.id)

  if (known !== undefined && !known.read && !marked.includes(props.id)) {
    yield* store.commands.markedRead(props.id)
  }

  const unreadId = Reactive.map(message.value, (found) =>
    found !== null && !found.read ? found.id : "",
  )

  yield* Effect.forkScoped(
    Stream.runForEach(
      Stream.filter(unreadId.changes, (id) => id !== ""),
      (id) => store.commands.markedRead(id),
    ),
  )

  const answer = yield* Reactive.zip(message.status, message.value)

  return {
    loading: Reactive.map(answer, ([status]) => status !== "loaded"),
    found: Reactive.map(answer, ([status, value]) => status === "loaded" && value !== null),
    missing: Reactive.map(answer, ([status, value]) => status === "loaded" && value === null),
    subject: Reactive.map(message.value, (found) => found?.subject ?? ""),
    fromLine: Reactive.map(message.value, (found) => (found === null ? "" : `From: ${found.from}`)),
    body: Reactive.map(message.value, (found) => found?.body ?? ""),
  }
})

export const MessagePage = compose(
  withProps({ id: Schema.String }),
  withStore(Router.Router, (router) => ({ back: router.link(home, {}) })),
  withMessage,
)((props) => (
  <section class="page">
    <p>
      <a href={props.back.href} onClick={props.back.onClick}>
        Back to inbox
      </a>
    </p>
    <Show when={props.loading}>
      <p>Loading message</p>
    </Show>
    <Show when={props.found}>
      <article>
        <h1>{props.subject}</h1>
        <p>{props.fromLine}</p>
        <p>{props.body}</p>
      </article>
    </Show>
    <Show when={props.missing}>
      <h1>Message not found</h1>
    </Show>
  </section>
))
