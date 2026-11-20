import { Schema } from "effect"
import { Events, Form, Props, Router, View } from "spar"
import { TextField } from "@spar/ui"

export const ShellView = View.make("ShellView", { page: Props.Element }, (props) => (
  <div class="app">{props.page}</div>
))

export const RedirectView = View.make("RedirectView", {}, () => <div class="redirect" />)

export const NotFoundView = View.make("NotFoundView", { today: Router.Link }, (props) => (
  <main class="not-found">
    <h1>Page not found</h1>
    <a href={props.today.href} onClick={props.today.onClick}>
      Go to today
    </a>
  </main>
))

export const MonthRouteView = View.make("MonthRouteView", { content: Props.Element }, (props) => (
  <div class="route">{props.content}</div>
))

export const LoadingView = View.make("LoadingView", {}, () => (
  <p role="status">Loading events</p>
))

export const NoEventsView = View.make("NoEventsView", {}, () => <p>No events</p>)

export const EmptyCellView = View.make("EmptyCellView", {}, () => (
  <div role="gridcell" class="cell empty" />
))

export const DayCellView = View.make(
  "DayCellView",
  {
    name: Schema.String,
    tabindex: Props.Reactive(Schema.Number),
    ariaSelected: Props.Reactive(Schema.String),
    text: Props.Reactive(Schema.String),
    handle: Props.Handle,
    onClick: Props.Action,
    onKeydown: Props.Handler("keydown"),
  },
  (props) => (
    <div
      role="gridcell"
      class="cell day"
      ref={props.handle}
      aria-label={props.name}
      aria-selected={props.ariaSelected}
      tabIndex={props.tabindex}
      onClick={props.onClick}
      onKeydown={props.onKeydown}
    >
      {props.text}
    </div>
  ),
)

export const TodayCellView = View.make(
  "TodayCellView",
  {
    name: Schema.String,
    tabindex: Props.Reactive(Schema.Number),
    ariaSelected: Props.Reactive(Schema.String),
    text: Props.Reactive(Schema.String),
    handle: Props.Handle,
    onClick: Props.Action,
    onKeydown: Props.Handler("keydown"),
  },
  (props) => (
    <div
      role="gridcell"
      class="cell day today"
      ref={props.handle}
      aria-label={props.name}
      aria-selected={props.ariaSelected}
      aria-current="date"
      tabIndex={props.tabindex}
      onClick={props.onClick}
      onKeydown={props.onKeydown}
    >
      {props.text}
    </div>
  ),
)

export const WeekRowView = View.make(
  "WeekRowView",
  {
    c0: Props.Element,
    c1: Props.Element,
    c2: Props.Element,
    c3: Props.Element,
    c4: Props.Element,
    c5: Props.Element,
    c6: Props.Element,
  },
  (props) => (
    <div role="row" class="week">
      {props.c0}
      {props.c1}
      {props.c2}
      {props.c3}
      {props.c4}
      {props.c5}
      {props.c6}
    </div>
  ),
)

export const EventRowView = View.make(
  "EventRowView",
  { text: Props.Reactive(Schema.String) },
  (props) => <li>{props.text}</li>,
)

export const EventListView = View.make("EventListView", { items: Props.Element }, (props) => (
  <ul role="list" aria-label="Events">
    {props.items}
  </ul>
))

export const MonthView = View.make(
  "MonthView",
  {
    title: Schema.String,
    prev: Router.Link,
    next: Router.Link,
    today: Router.Link,
    loading: Props.Element,
    rows: Props.Element,
    addDisabled: Props.Reactive(Schema.Boolean),
    onAdd: Props.Action,
    onFocusIn: Props.Action,
    onFocusOut: Props.Action,
    dayHeading: Props.Reactive(Schema.String),
    list: Props.Element,
    empty: Props.Element,
    dialog: Props.Element,
  },
  (props) => (
    <div class="month">
      <h1>{props.title}</h1>
      <nav class="nav">
        <a href={props.prev.href} onClick={props.prev.onClick}>
          Previous month
        </a>
        <a href={props.next.href} onClick={props.next.onClick}>
          Next month
        </a>
        <a href={props.today.href} onClick={props.today.onClick}>
          Today
        </a>
      </nav>
      {props.loading}
      <div
        role="grid"
        class="grid"
        aria-label={props.title}
        onFocusin={props.onFocusIn}
        onFocusout={props.onFocusOut}
      >
        <div role="row" class="week">
          <div role="columnheader">Mon</div>
          <div role="columnheader">Tue</div>
          <div role="columnheader">Wed</div>
          <div role="columnheader">Thu</div>
          <div role="columnheader">Fri</div>
          <div role="columnheader">Sat</div>
          <div role="columnheader">Sun</div>
        </div>
        {props.rows}
      </div>
      <button type="button" disabled={props.addDisabled} onClick={props.onAdd}>
        Add event
      </button>
      <section class="day">
        <h2>{props.dayHeading}</h2>
        {props.list}
        {props.empty}
      </section>
      {props.dialog}
    </div>
  ),
)

export const AddEventFormView = View.make(
  "AddEventFormView",
  {
    dateText: Props.Reactive(Schema.String),
    title: Form.Field(Schema.String),
    time: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onSubmit: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <form class="add-event" onSubmit={Events.prevent(props.onSubmit)}>
      <p>{props.dateText}</p>
      <TextField
        id="event-title"
        label="Title"
        hint="Shown in the day's list"
        type="text"
        field={props.title}
      />
      <TextField
        id="event-time"
        label="Time"
        hint="24-hour clock"
        type="text"
        field={props.time}
      />
      <button type="submit" disabled={props.busy}>
        Save
      </button>
      <button type="button" onClick={props.onCancel}>
        Cancel
      </button>
    </form>
  ),
)
