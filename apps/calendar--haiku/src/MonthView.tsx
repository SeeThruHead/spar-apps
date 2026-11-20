import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const LoadingStatusView = View.make(
  "LoadingStatus",
  { text: Schema.String },
  (props) => <p role="status">{props.text}</p>,
)

export const NoEventsView = View.make("NoEvents", { text: Schema.String }, (props) => (
  <p>{props.text}</p>
))

export const EventListView = View.make("EventList", { items: Props.Element }, (props) => (
  <ul role="list" aria-label="Events">
    {props.items}
  </ul>
))

export const EventItemView = View.make(
  "EventItem",
  { text: Props.Reactive(Schema.String) },
  (props) => <li>{props.text}</li>,
)

export const MonthView = View.make(
  "MonthView",
  {
    title: Schema.String,
    previous: Router.Link,
    following: Router.Link,
    today: Router.Link,
    status: Props.Element,
    addDisabled: Props.Reactive(Schema.Boolean),
    onAdd: Props.Action,
    rows: Props.Element,
    onKeydown: Props.Handler("keydown"),
    dayHeading: Props.Reactive(Schema.String),
    eventList: Props.Element,
    none: Props.Element,
    dialog: Props.Element,
  },
  (props) => (
    <section class="month">
      <h1>{props.title}</h1>
      <p class="links">
        <a href={props.previous.href} onClick={props.previous.onClick}>
          Previous month
        </a>{" "}
        <a href={props.today.href} onClick={props.today.onClick}>
          Today
        </a>{" "}
        <a href={props.following.href} onClick={props.following.onClick}>
          Next month
        </a>
      </p>
      {props.status}
      <table role="grid" aria-label={props.title} onKeydown={props.onKeydown}>
        <thead>
          <tr role="row">
            <th role="columnheader">Mon</th>
            <th role="columnheader">Tue</th>
            <th role="columnheader">Wed</th>
            <th role="columnheader">Thu</th>
            <th role="columnheader">Fri</th>
            <th role="columnheader">Sat</th>
            <th role="columnheader">Sun</th>
          </tr>
        </thead>
        <tbody>{props.rows}</tbody>
      </table>
      <p>
        <button type="button" disabled={props.addDisabled} onClick={props.onAdd}>
          Add event
        </button>
      </p>
      <h2>{props.dayHeading}</h2>
      {props.eventList}
      {props.none}
      {props.dialog}
    </section>
  ),
)
