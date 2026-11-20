import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const MoreButtonView = View.make(
  "MoreButtonView",
  {
    waiting: Props.Reactive(Schema.Boolean),
    onMore: Props.Action,
  },
  ({ waiting, onMore }) => (
    <button disabled={waiting} onClick={onMore}>
      Load more
    </button>
  ),
)

export const PostRowView = View.make(
  "PostRowView",
  {
    title: Props.Reactive(Schema.String),
    body: Props.Reactive(Schema.String),
    link: Router.Link,
  },
  ({ title, body, link }) => (
    <li>
      <a href={link.href} onClick={link.onClick}>
        {title}
      </a>
      <p>{body}</p>
    </li>
  ),
)

export const FeedView = View.make(
  "FeedView",
  {
    count: Props.Reactive(Schema.String),
    loading: Props.Reactive(Schema.String),
    done: Props.Reactive(Schema.String),
    rows: Props.Element,
    more: Props.Element,
  },
  ({ count, loading, done, rows, more }) => (
    <section>
      <h1>Feed</h1>
      <div role="status" aria-label="Loaded posts">
        {count}
      </div>
      <ul aria-label="Posts">{rows}</ul>
      <div>
        <p>{loading}</p>
        {more}
        <p>{done}</p>
      </div>
    </section>
  ),
)
