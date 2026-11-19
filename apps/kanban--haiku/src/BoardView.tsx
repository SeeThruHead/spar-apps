import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { SubmitButton, TextField } from "@spar/ui"

const cardFields = {
  title: Schema.String,
  onRight: Props.Action,
  onLeft: Props.Action,
  onRemove: Props.Action,
}

export const TodoCardView = View.make("TodoCardView", cardFields, (props) => (
  <li>
    {props.title}{" "}
    <button type="button" aria-label={`Move ${props.title} right`} onClick={props.onRight}>
      Right
    </button>{" "}
    <button type="button" aria-label={`Remove ${props.title}`} onClick={props.onRemove}>
      Remove
    </button>
  </li>
))

export const DoingCardView = View.make("DoingCardView", cardFields, (props) => (
  <li>
    {props.title}{" "}
    <button type="button" aria-label={`Move ${props.title} left`} onClick={props.onLeft}>
      Left
    </button>{" "}
    <button type="button" aria-label={`Move ${props.title} right`} onClick={props.onRight}>
      Right
    </button>{" "}
    <button type="button" aria-label={`Remove ${props.title}`} onClick={props.onRemove}>
      Remove
    </button>
  </li>
))

export const DoneCardView = View.make("DoneCardView", cardFields, (props) => (
  <li>
    {props.title}{" "}
    <button type="button" aria-label={`Move ${props.title} left`} onClick={props.onLeft}>
      Left
    </button>{" "}
    <button type="button" aria-label={`Remove ${props.title}`} onClick={props.onRemove}>
      Remove
    </button>
  </li>
))

export const RefusalView = View.make(
  "RefusalView",
  { message: Props.Reactive(Schema.String) },
  (props) => <p role="alert">{props.message}</p>,
)

export const BoardView = View.make(
  "BoardView",
  {
    todo: Props.Element,
    doing: Props.Element,
    done: Props.Element,
    todoCount: Props.Reactive(Schema.Finite),
    doingCount: Props.Reactive(Schema.Finite),
    doneCount: Props.Reactive(Schema.Finite),
    alert: Props.Element,
    field: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onSubmit: Props.Action,
  },
  (props) => (
    <main class="board">
      <h1>Board</h1>
      {props.alert}
      <div class="columns">
        <section class="column" aria-label="To do">
          <h2>To do</h2>
          <p>
            <output aria-label="To do count">{props.todoCount}</output>
          </p>
          <ul>{props.todo}</ul>
        </section>
        <section class="column" aria-label="Doing">
          <h2>Doing</h2>
          <p>
            <output aria-label="Doing count">{props.doingCount}</output>
          </p>
          <ul>{props.doing}</ul>
        </section>
        <section class="column" aria-label="Done">
          <h2>Done</h2>
          <p>
            <output aria-label="Done count">{props.doneCount}</output>
          </p>
          <ul>{props.done}</ul>
        </section>
      </div>
      <form aria-label="Add card" onSubmit={Events.prevent(props.onSubmit)}>
        <TextField
          id="card-title"
          label="Title"
          hint="A new card goes to the end of To do"
          type="text"
          field={props.field}
        />
        <SubmitButton label="Add card" busy={props.busy} />
      </form>
    </main>
  ),
)
