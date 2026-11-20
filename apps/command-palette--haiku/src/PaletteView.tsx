import { Schema } from "effect"
import { Props, View } from "spar"

export const PaletteView = View.make(
  "PaletteView",
  {
    filter: Props.Reactive(Schema.String),
    filterField: Props.Handle,
    onFilter: Props.Callback(Schema.String),
    onKey: Props.Callback(Schema.String),
    options: Props.Element,
    empty: Props.Reactive(Schema.String),
  },
  (props) => (
    <div class="palette" role="dialog" aria-modal="true" aria-label="Command palette">
      <input
        class="palette-filter"
        type="text"
        role="textbox"
        aria-label="Filter commands"
        ref={props.filterField}
        value={props.filter}
        onInput={(event) => props.onFilter(event.currentTarget.value)}
        onKeydown={(event) => props.onKey(event.key)}
      />
      <div class="palette-options" role="listbox" aria-label="Commands">
        {props.options}
      </div>
      <p class="palette-empty">{props.empty}</p>
    </div>
  ),
)

export const CommandRowView = View.make(
  "CommandRow",
  {
    name: Schema.String,
    selected: Props.Reactive(Schema.String),
    onRun: Props.Callback(Schema.String),
  },
  (props) => (
    <div
      class="palette-option"
      role="option"
      aria-label={props.name}
      aria-selected={props.selected}
      onClick={() => props.onRun(props.name)}
    >
      {props.name}
    </div>
  ),
)
