import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const FilterOptionView = View.make(
  "FilterOptionView",
  { value: Schema.String, text: Schema.String, selected: Props.Reactive(Schema.Boolean) },
  (props) => (
    <option value={props.value} selected={props.selected}>
      {props.text}
    </option>
  ),
)

export const FilterSelectView = View.make(
  "FilterSelectView",
  {
    label: Schema.String,
    current: Props.Reactive(Schema.String),
    onPick: Props.Callback(Schema.String),
    options: Props.Element,
  },
  (props) => (
    <div class="filter">
      <span>{props.label}</span>{" "}
      <select
        aria-label={props.label}
        value={props.current}
        onChange={(event) => props.onPick(event.currentTarget.value)}
      >
        {props.options}
      </select>
    </div>
  ),
)

export const ListPageView = View.make(
  "ListPageView",
  {
    breadcrumb: Props.Element,
    state: Props.Element,
    label: Props.Element,
    assignee: Props.Element,
    loading: Props.Element,
    results: Props.Element,
  },
  (props) => (
    <section>
      {props.breadcrumb}
      <form aria-label="Filters">
        {props.state}
        {props.label}
        {props.assignee}
      </form>
      {props.loading}
      {props.results}
    </section>
  ),
)

export const LoadingIssuesView = View.make("LoadingIssuesView", {}, () => (
  <p>Loading issues…</p>
))

export const ListResultsView = View.make(
  "ListResultsView",
  { count: Props.Reactive(Schema.String), list: Props.Element, none: Props.Element },
  (props) => (
    <div>
      <p role="status" aria-label="Issue count">
        {props.count}
      </p>
      {props.list}
      {props.none}
    </div>
  ),
)

export const IssueListView = View.make("IssueListView", { rows: Props.Element }, (props) => (
  <ul aria-label="Issues">{props.rows}</ul>
))

export const NoIssuesView = View.make("NoIssuesView", {}, () => (
  <p>No issues match these filters.</p>
))

export const IssueRowView = View.make(
  "IssueRowView",
  {
    id: Schema.String,
    link: Router.Link,
    title: Props.Reactive(Schema.String),
    state: Props.Reactive(Schema.String),
    label: Props.Reactive(Schema.String),
    assignee: Props.Reactive(Schema.String),
  },
  (props) => (
    <li>
      <span>{props.id}</span>{" "}
      <a href={props.link.href} onClick={props.link.onClick}>
        {props.title}
      </a>{" "}
      <span>{props.state}</span> <span>{props.label}</span> <span>{props.assignee}</span>
    </li>
  ),
)
