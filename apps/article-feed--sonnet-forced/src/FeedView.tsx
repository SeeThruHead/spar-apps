import { Schema } from "effect"
import { Props, View } from "spar"

export const ArticleCardView = View.make(
  "ArticleCardView",
  {
    title: Schema.String,
    byline: Props.Reactive(Schema.String),
  },
  (props) => (
    <li>
      <article aria-label={props.title}>
        <h2>{props.title}</h2>
        <p>{props.byline}</p>
      </article>
    </li>
  ),
)

export const ArticleListView = View.make(
  "ArticleListView",
  { items: Props.Element },
  (props) => <ul aria-label="Articles">{props.items}</ul>,
)

export const FeedView = View.make("FeedView", { list: Props.Element }, (props) => (
  <div class="feed">{props.list}</div>
))

export const FeedLoadingView = View.make("FeedLoadingView", {}, () => (
  <div role="status">Loading articles</div>
))

export const RootView = View.make(
  "RootView",
  {
    calls: Props.Reactive(Schema.Finite),
    onReload: Props.Action,
    feed: Props.Element,
  },
  (props) => (
    <main>
      <h1>Articles</h1>
      <p>
        Server calls: <output aria-label="Server calls">{props.calls}</output>
      </p>
      <button type="button" onClick={props.onReload}>
        Reload
      </button>
      {props.feed}
    </main>
  ),
)
