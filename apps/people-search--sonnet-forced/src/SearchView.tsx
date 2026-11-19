import { Schema } from "effect"
import { Props, View } from "spar"

export const ResultRowView = View.make(
  "ResultRowView",
  { name: Props.Reactive(Schema.String) },
  (props) => <li>{props.name}</li>,
)

export const SearchView = View.make(
  "SearchView",
  {
    status: Props.Reactive(Schema.String),
    rows: Props.Element,
    onSearch: Props.Callback(Schema.String),
  },
  (props) => (
    <main>
      <h1>People</h1>
      <input
        type="search"
        role="searchbox"
        aria-label="Search people"
        onInput={(event) => props.onSearch(event.currentTarget.value)}
      />
      <output aria-label="Search state">{props.status}</output>
      <ul aria-label="Results">{props.rows}</ul>
    </main>
  ),
)
