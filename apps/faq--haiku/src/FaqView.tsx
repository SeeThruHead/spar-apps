import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const RootView = View.make("RootView", { page: Props.Element }, (props) => (
  <main class="faq-app">{props.page}</main>
))

export const MissingView = View.make("MissingView", {}, () => <p>Page not found.</p>)

export const NoMatches = View.make("NoMatches", {}, () => (
  <p>No questions match your search.</p>
))

export const FaqView = View.make(
  "FaqView",
  {
    count: Props.Reactive(Schema.String),
    onSearch: Props.Callback(Schema.String),
    noMatches: Props.Element,
    orders: Props.Element,
    shipping: Props.Element,
    returns: Props.Element,
    payments: Props.Element,
    account: Props.Element,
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
        {props.count}
      </p>
      {props.noMatches}
      {props.orders}
      {props.shipping}
      {props.returns}
      {props.payments}
      {props.account}
    </div>
  ),
)

export const GroupView = View.make(
  "GroupView",
  { name: Schema.String, items: Props.Element },
  (props) => (
    <section aria-label={props.name}>
      <h2>{props.name}</h2>
      <ul class="faq-list">{props.items}</ul>
    </section>
  ),
)

export const QuestionView = View.make(
  "QuestionView",
  {
    parts: Props.Element,
    expanded: Props.Reactive(Schema.Literals(["true", "false"])),
    onToggle: Props.Action,
    scroll: Props.Handle,
    panel: Props.Element,
  },
  (props) => (
    <li class="faq-item" ref={props.scroll}>
      <h3>
        <button type="button" aria-expanded={props.expanded} onClick={props.onToggle}>
          {props.parts}
        </button>
      </h3>
      {props.panel}
    </li>
  ),
)

export const PartsView = View.make(
  "PartsView",
  { marked: Props.Element, plain: Props.Element },
  (props) => (
    <span>
      {props.marked}
      {props.plain}
    </span>
  ),
)

export const MarkView = View.make("MarkText", { text: Props.Reactive(Schema.String) }, (props) => (
  <mark>{props.text}</mark>
))

export const PlainView = View.make(
  "PlainText",
  { text: Props.Reactive(Schema.String) },
  (props) => <span>{props.text}</span>,
)

export const AnswerView = View.make(
  "AnswerView",
  {
    text: Props.Reactive(Schema.String),
    answer: Props.Reactive(Schema.String),
    link: Router.Link,
  },
  (props) => (
    <div class="faq-answer" role="region" aria-label={props.text}>
      <p>{props.answer}</p>
      <a href={props.link.href} onClick={props.link.onClick}>
        Link to this question
      </a>
    </div>
  ),
)
