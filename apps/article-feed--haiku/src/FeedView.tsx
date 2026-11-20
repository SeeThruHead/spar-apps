import { Schema } from "effect"
import { Props, View } from "spar"

export const LoadingView = View.make("LoadingView", { text: Schema.String }, (props) => (
  <output aria-label={props.text}>{props.text}</output>
))

export const FeedView = View.make(
  "FeedView",
  {
    status: Props.Element,
    list: Props.Element,
    calls: Props.Reactive(Schema.String),
    onReload: Props.Action,
  },
  (props) => (
    <main>
      <h1>Articles</h1>
      <p>
        Server calls <output aria-label="Server calls">{props.calls}</output>
      </p>
      <button type="button" onClick={props.onReload}>
        Reload
      </button>
      {props.status}
      {props.list}
    </main>
  ),
)
