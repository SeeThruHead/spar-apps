import { Schema } from "effect"
import { Props, View } from "spar"

export const WorkspaceView = View.make(
  "WorkspaceView",
  {
    files: Props.Element,
    theme: Props.Reactive(Schema.String),
    account: Props.Reactive(Schema.String),
    onOpen: Props.Action,
    palette: Props.Element,
    toast: Props.Element,
  },
  (props) => (
    <main class="workspace">
      <h1>Workspace</h1>
      <ul class="files" aria-label="Files">
        {props.files}
      </ul>
      <p>{props.theme}</p>
      <p>{props.account}</p>
      <button type="button" onClick={props.onOpen}>
        Command palette
      </button>
      {props.palette}
      {props.toast}
    </main>
  ),
)

export const FileRowView = View.make(
  "FileRow",
  {
    name: Props.Reactive(Schema.String),
  },
  (props) => <li>{props.name}</li>,
)

export const ToastView = View.make(
  "Toast",
  {
    text: Props.Reactive(Schema.String),
  },
  (props) => (
    <div class="toast" role="status" aria-label="Notification">
      {props.text}
    </div>
  ),
)
