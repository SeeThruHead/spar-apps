import { Schema } from "effect"
import { Props, View } from "spar"

export const PersonRowView = View.make(
  "PersonRowView",
  {
    name: Schema.String,
    onEnter: Props.Action,
    onLeave: Props.Action,
    onFocus: Props.Action,
    onBlur: Props.Action,
  },
  (props) => (
    <li>
      <button
        type="button"
        onPointerenter={props.onEnter}
        onPointerleave={props.onLeave}
        onFocus={props.onFocus}
        onBlur={props.onBlur}
      >
        {props.name}
      </button>
    </li>
  ),
)

export const DirectoryView = View.make(
  "DirectoryView",
  {
    calls: Props.Reactive(Schema.Int),
    rows: Props.Element,
    card: Props.Element,
  },
  (props) => (
    <main>
      <h1>People</h1>
      <p role="status" aria-label="Server calls">
        {props.calls}
      </p>
      <div class="layout">
        <ul aria-label="People" class="people">
          {props.rows}
        </ul>
        <aside class="side">{props.card}</aside>
      </div>
    </main>
  ),
)
