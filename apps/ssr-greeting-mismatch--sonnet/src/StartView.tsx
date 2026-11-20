import { Schema } from "effect"
import { Props, View } from "spar"

export const TaskRowView = View.make(
  "TaskRowView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <li>{text}</li>,
)

export const StartView = View.make(
  "StartView",
  {
    greeting: Props.Reactive(Schema.String),
    today: Props.Reactive(Schema.String),
    countText: Props.Reactive(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onRefresh: Props.Action,
    rows: Props.Element,
  },
  ({ greeting, today, countText, busy, onRefresh, rows }) => (
    <main>
      <title>Dashboard</title>
      <h1>{greeting}</h1>
      <p>{today}</p>
      <p role="status" aria-label="Open tasks">
        {countText}
      </p>
      <button type="button" disabled={busy} onClick={onRefresh}>
        Refresh count
      </button>
      <h2>Newest tasks</h2>
      <ul aria-label="Newest tasks">{rows}</ul>
    </main>
  ),
)
