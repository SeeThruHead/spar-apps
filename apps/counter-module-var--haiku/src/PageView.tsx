import { Schema } from "effect"
import { Props, View } from "spar"

export const PageView = View.make(
  "PageView",
  {
    counters: Props.Element,
    total: Props.Reactive(Schema.Finite),
    empty: Props.Reactive(Schema.String),
    history: Props.Element,
    onReset: Props.Action,
  },
  (props) => (
    <main class="page">
      <h1>Counters</h1>
      <div class="counters">{props.counters}</div>
      <p role="status" aria-label="Total" class="total">
        {props.total}
      </p>
      <button type="button" onClick={props.onReset}>
        Reset all
      </button>
      <h2>History</h2>
      <p class="empty">{props.empty}</p>
      <ul aria-label="History">{props.history}</ul>
    </main>
  ),
)
