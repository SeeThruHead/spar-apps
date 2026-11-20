import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const PostView = View.make(
  "PostView",
  {
    loading: Props.Reactive(Schema.String),
    heading: Props.Reactive(Schema.String),
    body: Props.Reactive(Schema.String),
    back: Router.Link,
  },
  ({ loading, heading, body, back }) => (
    <article>
      <p>{loading}</p>
      <h1>{heading}</h1>
      <p>{body}</p>
      <a href={back.href} onClick={back.onClick}>
        Back to feed
      </a>
    </article>
  ),
)
