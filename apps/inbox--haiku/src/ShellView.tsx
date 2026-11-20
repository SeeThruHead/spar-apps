import { Schema } from "effect"
import { Props, View } from "spar"

export const NotFoundView = View.make("NotFoundView", {}, () => <h1>Page not found</h1>)

export const ToastView = View.make(
  "ToastView",
  { onUndo: Props.Action },
  ({ onUndo }) => (
    <div role="status" aria-label="Notification">
      <p>Message archived</p>
      <button onClick={onUndo}>Undo</button>
    </div>
  ),
)

export const ShellView = View.make(
  "ShellView",
  {
    sync: Props.Reactive(Schema.String),
    toast: Props.Element,
    page: Props.Element,
  },
  ({ sync, toast, page }) => (
    <div>
      <p role="status" aria-label="Sync">
        {sync}
      </p>
      {toast}
      {page}
    </div>
  ),
)
