import { Schema } from "effect"
import { Props, UiState, View } from "spar"

export const PersonRowView = View.make(
  "PersonRowView",
  {
    id: Schema.Int,
    name: Props.Reactive(Schema.String),
    hovered: Props.State(Schema.Int),
    focused: Props.State(Schema.Int),
  },
  (props) => (
    <li>
      <button
        type="button"
        onPointerenter={UiState.set(props.hovered, props.id)}
        onPointerleave={UiState.set(props.hovered, 0)}
        onFocus={UiState.set(props.focused, props.id)}
        onBlur={UiState.set(props.focused, 0)}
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
    <main class="directory">
      <h1>People</h1>
      <p role="status" aria-label="Server calls">
        {props.calls}
      </p>
      <div class="layout">
        <ul class="people" aria-label="People">
          {props.rows}
        </ul>
        <div class="card-slot">{props.card}</div>
      </div>
    </main>
  ),
)
