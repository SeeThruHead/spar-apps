import { Schema } from "effect"
import { Props, View } from "spar"

export const LoadingView = View.make(
  "LoadingView",
  {
    text: Schema.String,
  },
  (props) => (
    <p role="status" aria-label={props.text}>
      {props.text}
    </p>
  ),
)

export const ArticleListView = View.make(
  "ArticleListView",
  {
    rows: Props.Element,
  },
  (props) => <ul aria-label="Articles">{props.rows}</ul>,
)

export const ArticleFeedView = View.make(
  "ArticleFeedView",
  {
    status: Props.Element,
    list: Props.Element,
    calls: Props.Reactive(Schema.Finite),
    onReload: Props.Action,
  },
  (props) => (
    <main>
      <h1>Articles</h1>
      <p>
        Server calls <span role="status" aria-label="Server calls">{props.calls}</span>
      </p>
      <button type="button" onClick={props.onReload}>
        Reload
      </button>
      {props.status}
      {props.list}
    </main>
  ),
)
