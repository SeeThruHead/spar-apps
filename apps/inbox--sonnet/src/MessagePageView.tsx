import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const MessagePageView = View.make(
  "MessagePageView",
  {
    back: Router.Link,
    loading: Props.Reactive(Schema.String),
    found: Props.Element,
    missing: Props.Element,
  },
  (props) => (
    <section class="message-page">
      <p>
        <a href={props.back.href} onClick={props.back.onClick}>
          Back to inbox
        </a>
      </p>
      <p>{props.loading}</p>
      {props.found}
      {props.missing}
    </section>
  ),
)

export const MessageBodyView = View.make(
  "MessageBodyView",
  {
    subject: Props.Reactive(Schema.String),
    from: Props.Reactive(Schema.String),
    body: Props.Reactive(Schema.String),
  },
  (props) => (
    <article>
      <h1>{props.subject}</h1>
      <p>{props.from}</p>
      <p>{props.body}</p>
    </article>
  ),
)

export const MissingMessageView = View.make("MissingMessageView", {}, () => (
  <h1>Message not found</h1>
))
