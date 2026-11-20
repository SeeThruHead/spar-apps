import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const PostLoadingView = View.make("PostLoadingView", {}, () => <p>Loading post…</p>)

export const PostMissingView = View.make("PostMissingView", {}, () => <h1>Post not found</h1>)

export const PostContentView = View.make(
  "PostContentView",
  {
    title: Props.Reactive(Schema.String),
    body: Props.Reactive(Schema.String),
  },
  (props) => (
    <article>
      <h1>{props.title}</h1>
      <p>{props.body}</p>
    </article>
  ),
)

export const PostPageView = View.make(
  "PostPageView",
  {
    loading: Props.Element,
    content: Props.Element,
    missing: Props.Element,
    home: Router.Link,
  },
  (props) => (
    <main class="post-page">
      {props.loading}
      {props.content}
      {props.missing}
      <p>
        <a href={props.home.href} onClick={props.home.onClick}>
          Back to feed
        </a>
      </p>
    </main>
  ),
)
