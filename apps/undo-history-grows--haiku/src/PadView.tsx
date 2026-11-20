import { Schema } from "effect"
import { Props, View } from "spar"

export const CellView = View.make(
  "CellView",
  {
    label: Schema.String,
    pressed: Props.Reactive(Schema.String),
    cellClass: Props.Reactive(Schema.String),
    onToggle: Props.Action,
  },
  (props) => (
    <button
      type="button"
      class={props.cellClass}
      aria-label={props.label}
      aria-pressed={props.pressed}
      onClick={props.onToggle}
    />
  ),
)

export const PadView = View.make(
  "PadView",
  {
    filled: Props.Reactive(Schema.Finite),
    history: Props.Reactive(Schema.String),
    undoDisabled: Props.Reactive(Schema.Boolean),
    redoDisabled: Props.Reactive(Schema.Boolean),
    onUndo: Props.Action,
    onRedo: Props.Action,
    cells: Props.Element,
  },
  (props) => (
    <main>
      <h1>Drawing pad</h1>
      <div class="readouts">
        <div role="status" aria-label="Filled cells">
          {props.filled}
        </div>
        <div role="status" aria-label="History">
          {props.history}
        </div>
      </div>
      <div class="controls">
        <button type="button" disabled={props.undoDisabled} onClick={props.onUndo}>
          Undo
        </button>
        <button type="button" disabled={props.redoDisabled} onClick={props.onRedo}>
          Redo
        </button>
      </div>
      <div role="group" aria-label="Drawing pad" class="pad">
        {props.cells}
      </div>
    </main>
  ),
)
