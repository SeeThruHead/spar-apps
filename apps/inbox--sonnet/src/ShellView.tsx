import { Schema } from "effect"
import { Props, View } from "spar"

export const ShellView = View.make(
  "ShellView",
  { sync: Props.Reactive(Schema.String), toast: Props.Element, page: Props.Element },
  (props) => (
    <div class="app">
      <p role="status" aria-label="Sync">
        {props.sync}
      </p>
      {props.toast}
      <main>{props.page}</main>
    </div>
  ),
)

export const ToastBoxView = View.make("ToastBoxView", { onUndo: Props.Action }, (props) => (
  <div role="status" aria-label="Notification" class="toast">
    <span>Message archived</span>{" "}
    <button type="button" onClick={props.onUndo}>
      Undo
    </button>
  </div>
))

export const NotFoundPageView = View.make("NotFoundPageView", {}, () => <p>Page not found</p>)
