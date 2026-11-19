import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { SubmitButton, TextField } from "@spar/ui"

export const MoveButtonView = View.make(
  "MoveButtonView",
  { label: Schema.String, onClick: Props.Action },
  ({ label, onClick }) => (
    <button type="button" onClick={onClick}>
      {label}
    </button>
  ),
)

export const CardView = View.make(
  "CardView",
  {
    title: Schema.String,
    left: Props.Element,
    right: Props.Element,
    removeLabel: Schema.String,
    onRemove: Props.Action,
  },
  (props) => (
    <li>
      <span>{props.title}</span> {props.left} {props.right}{" "}
      <button type="button" onClick={props.onRemove}>
        {props.removeLabel}
      </button>
    </li>
  ),
)

export const ColumnView = View.make(
  "ColumnView",
  {
    name: Schema.String,
    count: Props.Reactive(Schema.Finite),
    cards: Props.Element,
  },
  (props) => (
    <section class="column" aria-label={props.name}>
      <h2>{props.name}</h2>
      <p>
        <output aria-label={`${props.name} count`}>{props.count}</output>
      </p>
      <ul>{props.cards}</ul>
    </section>
  ),
)

export const AlertView = View.make(
  "AlertView",
  { message: Props.Reactive(Schema.String) },
  ({ message }) => <p role="alert">{message}</p>,
)

export const BoardView = View.make(
  "BoardView",
  {
    columns: Props.Element,
    alert: Props.Element,
    field: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onSubmit: Props.Action,
  },
  (props) => (
    <main>
      <h1>Board</h1>
      {props.alert}
      <div class="columns">{props.columns}</div>
      <form aria-label="Add card" onSubmit={Events.prevent(props.onSubmit)}>
        <TextField id="card-title" label="Title" hint="Name the card" type="text" field={props.field} />
        <SubmitButton label="Add card" busy={props.busy} />
      </form>
    </main>
  ),
)
