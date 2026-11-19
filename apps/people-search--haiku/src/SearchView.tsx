import { Schema } from "effect"
import { Props, View } from "spar"

export const PersonView = View.make(
  "PersonView",
  {
    name: Props.Reactive(Schema.String),
  },
  (props) => <li>{props.name}</li>,
)

export const SearchView = View.make(
  "SearchView",
  {
    text: Props.Reactive(Schema.String),
    status: Props.Reactive(Schema.String),
    results: Props.Element,
    onText: Props.Callback(Schema.String),
  },
  (props) => (
    <main class="search">
      <h1>People</h1>
      <input
        type="search"
        role="searchbox"
        aria-label="Search people"
        value={props.text}
        onInput={(event) => props.onText(event.currentTarget.value)}
      />
      <p>
        <output aria-label="Search state">{props.status}</output>
      </p>
      <ul aria-label="Results" class="results">
        {props.results}
      </ul>
    </main>
  ),
)
