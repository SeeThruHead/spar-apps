import { Schema } from "effect"
import { Props, View } from "spar"

export const PersonRowView = View.make(
  "PersonRowView",
  {
    name: Props.Reactive(Schema.String),
  },
  (props) => <li>{props.name}</li>,
)

export const SearchView = View.make(
  "SearchView",
  {
    state: Props.Reactive(Schema.String),
    rows: Props.Element,
    onText: Props.Callback(Schema.String),
  },
  (props) => (
    <main>
      <h1>People</h1>
      <input
        type="search"
        role="searchbox"
        aria-label="Search people"
        onInput={(event) => props.onText(event.currentTarget.value)}
      />
      <output aria-label="Search state">{props.state}</output>
      <ul aria-label="Results">{props.rows}</ul>
    </main>
  ),
)
