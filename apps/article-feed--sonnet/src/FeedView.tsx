import { Schema } from "effect"
import { Props, View } from "spar"

export const LoadingView = View.make("LoadingView", {}, () => (
  <p role="status">Loading articles</p>
))

export const CardView = View.make(
  "CardView",
  {
    title: Props.Reactive(Schema.String),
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

export const ListView = View.make("ListView", { rows: Props.Element }, (props) => (
  <ul aria-label="Articles">{props.rows}</ul>
))

export const FeedView = View.make(
  "FeedView",
  {
    loading: Props.Element,
    list: Props.Element,
    calls: Props.Reactive(Schema.Finite),
    onReload: Props.Action,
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
      {props.loading}
      {props.list}
    </main>
  ),
)
