import { Schema } from "effect"
import { Props, View } from "spar"

export const CellView = View.make(
  "CellView",
  {
    label: Schema.String,
    pressed: Props.Reactive(Schema.String),
    onToggle: Props.Action,
  },
  (props) => (
    <button type="button" class="cell" aria-label={props.label} aria-pressed={props.pressed} onClick={props.onToggle} />
  ),
)

export const PadView = View.make(
  "PadView",
  {
    filled: Props.Reactive(Schema.Int),
    history: Props.Reactive(Schema.String),
    cannotUndo: Props.Reactive(Schema.Boolean),
    cannotRedo: Props.Reactive(Schema.Boolean),
    onUndo: Props.Action,
    onRedo: Props.Action,
    cells: Props.Element,
  },
  (props) => (
    <main>
      <h1>Drawing pad</h1>
      <p>
        <span role="status" aria-label="Filled cells">
          {props.filled}
        </span>
      </p>
      <p>
        <span role="status" aria-label="History">
          {props.history}
        </span>
      </p>
      <p>
        <button type="button" disabled={props.cannotUndo} onClick={props.onUndo}>
          Undo
        </button>{" "}
        <button type="button" disabled={props.cannotRedo} onClick={props.onRedo}>
          Redo
        </button>
      </p>
      <div role="group" aria-label="Drawing pad" class="pad">
        {props.cells}
      </div>
    </main>
  ),
)
