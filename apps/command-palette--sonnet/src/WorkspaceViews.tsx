import { Schema } from "effect"
import { Props, View } from "spar"

export const FileRowView = View.make("FileRowView", { name: Schema.String }, (props) => (
  <li>{props.name}</li>
))

export const NoticeView = View.make("NoticeView", { text: Props.Reactive(Schema.String) }, (props) => (
  <div class="toast" role="status" aria-label="Notification">
    {props.text}
  </div>
))

export const OptionView = View.make(
  "OptionView",
  {
    name: Schema.String,
    selected: Props.Reactive(Schema.String),
    onPick: Props.Action,
  },
  (props) => (
    <li role="option" aria-selected={props.selected} onClick={props.onPick}>
      {props.name}
    </li>
  ),
)

export const PaletteView = View.make(
  "PaletteView",
  {
    filter: Props.Reactive(Schema.String),
    rows: Props.Element,
    empty: Props.Reactive(Schema.String),
    onFilter: Props.Callback(Schema.String),
    onKeydown: Props.Handler("keydown", "input"),
  },
  (props) => (
    <div class="palette">
      <input
        type="text"
        role="textbox"
        aria-label="Filter commands"
        autofocus
        value={props.filter}
        onInput={(event) => props.onFilter(event.currentTarget.value)}
        onKeydown={props.onKeydown}
      />
      <ul role="listbox" aria-label="Commands">
        {props.rows}
      </ul>
      <p>{props.empty}</p>
    </div>
  ),
)

export const WorkspaceView = View.make(
  "WorkspaceView",
  {
    files: Props.Element,
    theme: Props.Reactive(Schema.String),
    account: Props.Reactive(Schema.String),
    onOpen: Props.Action,
    palette: Props.Element,
    notice: Props.Element,
  },
  (props) => (
    <main>
      <h1>Workspace</h1>
      <ul aria-label="Files">{props.files}</ul>
      <p>{props.theme}</p>
      <p>{props.account}</p>
      <button type="button" onClick={props.onOpen}>
        Command palette
      </button>
      {props.palette}
      {props.notice}
    </main>
  ),
)
