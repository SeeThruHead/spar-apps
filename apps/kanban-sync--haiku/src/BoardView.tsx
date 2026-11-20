import { Schema } from "effect"
import { Props, View } from "spar"

export const MoveButtonView = View.make(
  "MoveButtonView",
  {
    label: Schema.String,
    onMove: Props.Action,
  },
  (props) => (
    <button type="button" onClick={props.onMove}>
      {props.label}
    </button>
  ),
)

export const CardView = View.make(
  "CardView",
  {
    title: Schema.String,
    toTodo: Props.Element,
    toDoing: Props.Element,
    toDone: Props.Element,
  },
  (props) => (
    <li class="card">
      <span>{props.title}</span> {props.toTodo}
      {props.toDoing}
      {props.toDone}
    </li>
  ),
)

export const ColumnView = View.make(
  "ColumnView",
  {
    name: Schema.String,
    cards: Props.Element,
  },
  (props) => (
    <section role="region" aria-label={props.name} class="column">
      <h2>{props.name}</h2>
      <ul>{props.cards}</ul>
    </section>
  ),
)

export const LogLineView = View.make(
  "LogLineView",
  {
    text: Props.Reactive(Schema.String),
  },
  (props) => <li>{props.text}</li>,
)

export const ToastView = View.make(
  "ToastView",
  {
    text: Props.Reactive(Schema.String),
    onDismiss: Props.Action,
  },
  (props) => (
    <div role="alert" class="toast">
      <p>{props.text}</p>
      <button type="button" onClick={props.onDismiss}>
        Dismiss
      </button>
    </div>
  ),
)

export const BoardView = View.make(
  "BoardView",
  {
    online: Props.Reactive(Schema.Literals(["true", "false"])),
    pending: Props.Reactive(Schema.String),
    onToggle: Props.Action,
    todo: Props.Element,
    doing: Props.Element,
    done: Props.Element,
    log: Props.Element,
    toasts: Props.Element,
  },
  (props) => (
    <main>
      <h1>Board</h1>
      <p>
        <button
          type="button"
          role="switch"
          aria-label="Online"
          aria-checked={props.online}
          class="switch"
          onClick={props.onToggle}
        >
          Online
        </button>{" "}
        <span role="status" aria-label="Pending moves">
          {props.pending}
        </span>
      </p>
      <div class="columns">
        {props.todo}
        {props.doing}
        {props.done}
      </div>
      <ul aria-label="Sync log" class="log">
        {props.log}
      </ul>
      <div class="toasts">{props.toasts}</div>
    </main>
  ),
)
