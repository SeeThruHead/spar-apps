import { Schema } from "effect"
import { Events, Props, View } from "spar"

export const AlertView = View.make(
  "AlertView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <p role="alert">{text}</p>,
)

export const ResultRowView = View.make(
  "ResultRowView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <li>{text}</li>,
)

export const ResultsView = View.make(
  "ResultsView",
  { rows: Props.Element },
  ({ rows }) => <ul aria-label="Nearby stores">{rows}</ul>,
)

export const SearchView = View.make(
  "SearchView",
  {
    draft: Props.Reactive(Schema.String),
    status: Props.Reactive(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    alert: Props.Element,
    list: Props.Element,
    onText: Props.Callback(Schema.String),
    onSubmit: Props.Action,
  },
  (props) => (
    <main class="locator">
      <h1>Store locator</h1>
      <form aria-label="Find stores" onSubmit={Events.prevent(props.onSubmit)}>
        <label for="address">Address</label>
        <input
          id="address"
          type="text"
          value={props.draft}
          onInput={(event) => props.onText(event.currentTarget.value)}
        />
        <button type="submit" disabled={props.busy}>
          Find stores
        </button>
      </form>
      {props.alert}
      <p role="status" aria-label="Search status">
        {props.status}
      </p>
      {props.list}
    </main>
  ),
)
