import { Schema } from "effect"
import { Props, View } from "spar"

export const ResultRowView = View.make(
  "ResultRowView",
  {
    label: Props.Reactive(Schema.String),
    name: Props.Reactive(Schema.String),
    value: Props.Reactive(Schema.String),
    width: Props.Reactive(Schema.String),
  },
  (props) => (
    <li class="result">
      <span>{props.label}</span>
      <div class="track">
        <div
          class="bar"
          role="meter"
          aria-label={props.name}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={props.value}
          style={props.width}
        ></div>
      </div>
    </li>
  ),
)
