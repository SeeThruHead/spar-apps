import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const MarkRowView = View.make(
  "MarkRowView",
  {
    before: Props.Reactive(Schema.String),
    hit: Props.Reactive(Schema.String),
  },
  (props) => (
    <span>
      {props.before}
      <mark>{props.hit}</mark>
    </span>
  ),
)

export const ItemView = View.make(
  "ItemView",
  {
    label: Schema.String,
    answer: Schema.String,
    hidden: Props.Reactive(Schema.Boolean),
    closed: Props.Reactive(Schema.Boolean),
    expanded: Props.Reactive(Schema.String),
    rows: Props.Element,
    tail: Props.Reactive(Schema.String),
    onToggle: Props.Action,
    link: Router.Link,
    item: Props.Handle,
  },
  (props) => (
    <div class="item" hidden={props.hidden} ref={props.item}>
      <h3>
        <button type="button" aria-expanded={props.expanded} onClick={props.onToggle}>
          {props.rows}
          {props.tail}
        </button>
      </h3>
      <div role="region" aria-label={props.label} hidden={props.closed}>
        <p>{props.answer}</p>
        <a href={props.link.href} onClick={props.link.onClick}>
          Link to this question
        </a>
      </div>
    </div>
  ),
)

export const GroupView = View.make(
  "GroupView",
  {
    name: Schema.String,
    hidden: Props.Reactive(Schema.Boolean),
    items: Props.Element,
  },
  (props) => (
    <section role="region" aria-label={props.name} hidden={props.hidden}>
      <h2>{props.name}</h2>
      {props.items}
    </section>
  ),
)

export const NoMatchView = View.make("NoMatchView", {}, () => (
  <p>No questions match your search.</p>
))

export const FaqView = View.make(
  "FaqView",
  {
    status: Props.Reactive(Schema.String),
    groups: Props.Element,
    empty: Props.Element,
    onSearch: Props.Callback(Schema.String),
  },
  (props) => (
    <div class="faq">
      <h1>Frequently asked questions</h1>
      <input
        type="search"
        role="searchbox"
        aria-label="Search questions"
        onInput={(event) => props.onSearch(event.currentTarget.value)}
      />
      <p role="status" aria-label="Match count">
        {props.status}
      </p>
      {props.empty}
      {props.groups}
    </div>
  ),
)

export const MissingView = View.make("MissingView", {}, () => <p>This page does not exist.</p>)

export const RootView = View.make("RootView", { page: Props.Element }, (props) => (
  <div class="app">{props.page}</div>
))
