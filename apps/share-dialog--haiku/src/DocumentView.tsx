import { Schema } from "effect"
import { Props, View } from "spar"

export const DocumentView = View.make(
  "DocumentView",
  {
    pressed: Props.Reactive(Schema.String),
    onStar: Props.Action,
    access: Props.Reactive(Schema.String),
    onShare: Props.Action,
    panel: Props.Element,
  },
  (props) => (
    <main class="document">
      <h1>Quarterly plan</h1>
      <p>Draft numbers for the next quarter.</p>
      <p>
        <button type="button" aria-pressed={props.pressed} onClick={props.onStar}>
          Star
        </button>
      </p>
      <p role="status" aria-label="Access count">
        {props.access}
      </p>
      <p>
        <button type="button" onClick={props.onShare}>
          Share
        </button>
      </p>
      {props.panel}
    </main>
  ),
)
