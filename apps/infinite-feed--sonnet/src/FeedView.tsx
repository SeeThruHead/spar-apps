import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const PostRowView = View.make(
  "PostRowView",
  {
    title: Props.Reactive(Schema.String),
    body: Props.Reactive(Schema.String),
    link: Router.Link,
  },
  (props) => (
    <li class="post">
      <a href={props.link.href} onClick={props.link.onClick}>
        {props.title}
      </a>
      <p>{props.body}</p>
    </li>
  ),
)

export const LoadingPostsView = View.make("LoadingPostsView", {}, () => <p>Loading posts…</p>)

export const NoMorePostsView = View.make("NoMorePostsView", {}, () => <p>No more posts</p>)

export const LoadMoreView = View.make(
  "LoadMoreView",
  {
    disabled: Props.Reactive(Schema.Boolean),
    onMore: Props.Action,
  },
  (props) => (
    <button type="button" disabled={props.disabled} onClick={props.onMore}>
      Load more
    </button>
  ),
)

export const FeedView = View.make(
  "FeedView",
  {
    count: Props.Reactive(Schema.String),
    rows: Props.Element,
    loadingText: Props.Element,
    loadMore: Props.Element,
    noMore: Props.Element,
  },
  (props) => (
    <main class="feed">
      <h1>Feed</h1>
      <p role="status" aria-label="Loaded posts">
        {props.count}
      </p>
      <ul aria-label="Posts">{props.rows}</ul>
      <div id="feed-end" class="feed-end">
        {props.loadingText}
        {props.loadMore}
        {props.noMore}
      </div>
    </main>
  ),
)
