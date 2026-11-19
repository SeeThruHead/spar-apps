import { Schema } from "effect"
import { Props, View } from "spar"

export const TextView = View.make(
  "DashboardText",
  {
    text: Props.Reactive(Schema.String),
  },
  (props) => <p>{props.text}</p>,
)

export const LoadingView = View.make(
  "DashboardLoading",
  {
    message: Schema.String,
  },
  (props) => <p role="status">{props.message}</p>,
)

export const ActivityItemView = View.make(
  "ActivityItem",
  {
    text: Props.Reactive(Schema.String),
  },
  (props) => <li>{props.text}</li>,
)

export const ActivityListView = View.make(
  "ActivityList",
  {
    rows: Props.Element,
  },
  (props) => <ul>{props.rows}</ul>,
)

export const DashboardView = View.make(
  "DashboardView",
  {
    state: Props.Reactive(Schema.String),
    onRefresh: Props.Action,
    profile: Props.Element,
    profileLoading: Props.Element,
    team: Props.Element,
    teamLoading: Props.Element,
    notifications: Props.Element,
    notificationsLoading: Props.Element,
    billing: Props.Element,
    billingLoading: Props.Element,
    activity: Props.Element,
    activityLoading: Props.Element,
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
        {props.profile}
        {props.profileLoading}
      </section>
      <section role="region" aria-label="Team">
        {props.team}
        {props.teamLoading}
      </section>
      <section role="region" aria-label="Notifications">
        {props.notifications}
        {props.notificationsLoading}
      </section>
      <section role="region" aria-label="Billing">
        {props.billing}
        {props.billingLoading}
      </section>
      <section role="region" aria-label="Activity">
        {props.activity}
        {props.activityLoading}
      </section>
    </main>
  ),
)
