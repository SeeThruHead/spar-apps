import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const LoadingMessageView = View.make(
  "LoadingMessageView",
  {},
  () => <p>Loading message</p>,
)

export const MissingMessageView = View.make(
  "MissingMessageView",
  {},
  () => <h1>Message not found</h1>,
)

export const FoundMessageView = View.make(
  "FoundMessageView",
  {
    subject: Props.Reactive(Schema.String),
    from: Props.Reactive(Schema.String),
    body: Props.Reactive(Schema.String),
  },
  ({ subject, from, body }) => (
    <article>
      <h1>{subject}</h1>
      <p>{from}</p>
      <p>{body}</p>
    </article>
  ),
)

export const MessagePageView = View.make(
  "MessagePageView",
  {
    back: Router.Link,
    loading: Props.Element,
    missing: Props.Element,
    found: Props.Element,
  },
  ({ back, loading, missing, found }) => (
    <section>
      <a href={back.href} onClick={back.onClick}>
        Back to inbox
      </a>
      {loading}
      {missing}
      {found}
    </section>
  ),
)
