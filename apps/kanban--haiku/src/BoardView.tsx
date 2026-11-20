import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { SubmitButton, TextField } from "@spar/ui"

export const BoardView = View.make(
  "BoardView",
  {
    alert: Props.Element,
    field: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onSubmit: Props.Action,
    todo: Props.Element,
    doing: Props.Element,
    done: Props.Element,
  },
  (props) => (
    <main class="board">
      <h1>Board</h1>
      {props.alert}
      <div class="columns">
        {props.todo}
        {props.doing}
        {props.done}
      </div>
      <form aria-label="Add card" class="add-card" onSubmit={Events.prevent(props.onSubmit)}>
        <TextField
          id="new-card-title"
          label="Title"
          type="text"
          hint="Goes to the end of To do"
          field={props.field}
        />
        <SubmitButton label="Add card" busy={props.busy} />
      </form>
    </main>
  ),
)

export const AlertView = View.make(
  "AlertView",
  { message: Props.Reactive(Schema.String) },
  (props) => (
    <p class="alert" role="alert">
      {props.message}
    </p>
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
    <section class="column" role="region" aria-label={props.name}>
      <h2>{props.name}</h2>
      <p>
        <output aria-label={`${props.name} count`}>{props.count}</output>
      </p>
      <ul>{props.cards}</ul>
    </section>
  ),
)

export const CardView = View.make(
  "CardView",
  {
    title: Schema.String,
    left: Props.Element,
    right: Props.Element,
    onRemove: Props.Action,
  },
  (props) => (
    <li class="card">
      <span>{props.title}</span> {props.left} {props.right}{" "}
      <button type="button" onClick={props.onRemove}>
        {`Remove ${props.title}`}
      </button>
    </li>
  ),
)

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
