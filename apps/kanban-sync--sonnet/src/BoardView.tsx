import { Schema } from "effect"
import { Props, View } from "spar"

export const MoveButtonView = View.make(
  "MoveButtonView",
  { label: Schema.String, onMove: Props.Action },
  ({ label, onMove }) => (
    <button type="button" onClick={onMove}>
      {label}
    </button>
  ),
)

export const CardView = View.make(
  "CardView",
  { title: Schema.String, buttons: Props.Element },
  ({ title, buttons }) => (
    <li class="card">
      <span class="card-title">{title}</span> {buttons}
    </li>
  ),
)

export const ColumnView = View.make(
  "ColumnView",
  { name: Schema.String, cards: Props.Element },
  ({ name, cards }) => (
    <section class="column" aria-label={name}>
      <h2>{name}</h2>
      <ul>{cards}</ul>
    </section>
  ),
)

export const LogLineView = View.make(
  "LogLineView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <li>{text}</li>,
)

export const ToastView = View.make(
  "ToastView",
  { text: Props.Reactive(Schema.String), onDismiss: Props.Action },
  ({ text, onDismiss }) => (
    <div class="toast">
      <div role="alert">{text}</div>
      <button type="button" onClick={onDismiss}>
        Dismiss
      </button>
    </div>
  ),
)

export const BoardPageView = View.make(
  "BoardPageView",
  {
    online: Props.Reactive(Schema.Boolean),
    pending: Props.Reactive(Schema.Finite),
    onToggle: Props.Action,
    todo: Props.Element,
    doing: Props.Element,
    done: Props.Element,
    log: Props.Element,
    toasts: Props.Element,
  },
  (props) => (
    <main class="board-page">
      <h1>Board</h1>
      <p>
        <input
          type="checkbox"
          role="switch"
          aria-label="Online"
          checked={props.online}
          onChange={props.onToggle}
        />{" "}
        Pending moves{" "}
        <output role="status" aria-label="Pending moves">
          {props.pending}
        </output>
      </p>
      <div class="columns">
        {props.todo}
        {props.doing}
        {props.done}
      </div>
      <h2>Sync</h2>
      <ul aria-label="Sync log">{props.log}</ul>
      <div class="toasts">{props.toasts}</div>
    </main>
  ),
)
