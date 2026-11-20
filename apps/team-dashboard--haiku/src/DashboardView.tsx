import { Schema } from "effect"
import { Props, View } from "spar"

export const StatusView = View.make(
  "StatusView",
  { text: Schema.String },
  (props) => <p role="status">{props.text}</p>,
)

export const TextView = View.make(
  "TextView",
  { text: Props.Reactive(Schema.String) },
  (props) => <p>{props.text}</p>,
)

export const ActivityListView = View.make(
  "ActivityListView",
  { rows: Props.Element },
  (props) => <ul>{props.rows}</ul>,
)

export const ActivityItemView = View.make(
  "ActivityItemView",
  { text: Props.Reactive(Schema.String) },
  (props) => <li>{props.text}</li>,
)

export const DashboardView = View.make(
  "DashboardView",
  {
    state: Props.Reactive(Schema.String),
    profileLoading: Props.Element,
    profileLoaded: Props.Element,
    teamLoading: Props.Element,
    teamLoaded: Props.Element,
    notificationsLoading: Props.Element,
    notificationsLoaded: Props.Element,
    billingLoading: Props.Element,
    billingLoaded: Props.Element,
    activityLoading: Props.Element,
    activityLoaded: Props.Element,
    onRefresh: Props.Action,
  },
  (props) => (
    <main>
      <h1>Dashboard</h1>
      <p role="status" aria-label="Dashboard state">
        {props.state}
      </p>
      <button type="button" onClick={props.onRefresh}>
        Refresh
      </button>
      <section role="region" aria-label="Profile">
        {props.profileLoading}
        {props.profileLoaded}
      </section>
      <section role="region" aria-label="Team">
        {props.teamLoading}
        {props.teamLoaded}
      </section>
      <section role="region" aria-label="Notifications">
        {props.notificationsLoading}
        {props.notificationsLoaded}
      </section>
      <section role="region" aria-label="Billing">
        {props.billingLoading}
        {props.billingLoaded}
      </section>
      <section role="region" aria-label="Activity">
        {props.activityLoading}
        {props.activityLoaded}
      </section>
    </main>
  ),
)
