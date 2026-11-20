import { Schema } from "effect"
import { Props, View } from "spar"

export const TaskRowView = View.make(
  "TaskRowView",
  {
    id: Schema.String,
    label: Props.Reactive(Schema.String),
  },
  (props) => <li>{props.label}</li>,
)

export const DashboardView = View.make(
  "DashboardView",
  {
    greeting: Schema.String,
    today: Schema.String,
    status: Props.Reactive(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onRefresh: Props.Action,
    newest: Props.Element,
  },
  (props) => (
    <main>
      <h1>{props.greeting}</h1>
      <p>{props.today}</p>
      <section>
        <p role="status" aria-label="Open tasks">
          {props.status}
        </p>
        <button type="button" disabled={props.busy} onClick={props.onRefresh}>
          Refresh count
        </button>
      </section>
      <h2>Newest tasks</h2>
      <ul aria-label="Newest tasks">{props.newest}</ul>
    </main>
  ),
)
