import { Schema } from "effect"
import { Props, View } from "spar"

export const ResultView = View.make(
  "ResultView",
  {
    name: Props.Reactive(Schema.String),
  },
  (props) => <li>{props.name}</li>,
)

export const SearchView = View.make(
  "SearchView",
  {
    onType: Props.Callback(Schema.String),
    status: Props.Reactive(Schema.String),
    rows: Props.Element,
  },
  (props) => (
    <main>
      <h1>People</h1>
      <input
        type="search"
        role="searchbox"
        aria-label="Search people"
        onInput={(event) => props.onType(event.currentTarget.value)}
      />
      <p role="status" aria-label="Search state">
        {props.status}
      </p>
      <ul aria-label="Results">{props.rows}</ul>
    </main>
  ),
)
