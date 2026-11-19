import { Schema } from "effect"
import { Props, View } from "spar"

export const ActivityItemView = View.make(
  "ActivityItemView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <li>{text}</li>,
)

export const DashboardView = View.make(
  "DashboardView",
  {
    round: Props.Reactive(Schema.Int),
    profile: Schema.String,
    team: Schema.String,
    notifications: Schema.String,
    billing: Schema.String,
    activity: Props.Element,
  },
  (props) => (
    <div class="panels">
      <output aria-label="Dashboard state">Dashboard ready</output>
      <section aria-label="Profile">
        <h2>Profile</h2>
        <p>{props.profile}</p>
      </section>
      <section aria-label="Team">
        <h2>Team</h2>
        <p>{props.team}</p>
      </section>
      <section aria-label="Notifications">
        <h2>Notifications</h2>
        <p>{props.notifications}</p>
      </section>
      <section aria-label="Billing">
        <h2>Billing</h2>
        <p>{props.billing}</p>
      </section>
      <section aria-label="Activity">
        <h2>Activity</h2>
        <ul>{props.activity}</ul>
      </section>
    </div>
  ),
)

export const DashboardLoadingView = View.make(
  "DashboardLoadingView",
  { round: Props.Reactive(Schema.Int) },
  () => (
    <div class="panels">
      <output aria-label="Dashboard state">Loading dashboard</output>
      <section aria-label="Profile">
        <h2>Profile</h2>
        <output>Loading</output>
      </section>
      <section aria-label="Team">
        <h2>Team</h2>
        <output>Loading</output>
      </section>
      <section aria-label="Notifications">
        <h2>Notifications</h2>
        <output>Loading</output>
      </section>
      <section aria-label="Billing">
        <h2>Billing</h2>
        <output>Loading</output>
      </section>
      <section aria-label="Activity">
        <h2>Activity</h2>
        <output>Loading</output>
      </section>
    </div>
  ),
)

export const PageView = View.make(
  "PageView",
  { content: Props.Element, onRefresh: Props.Action },
  (props) => (
    <main>
      <h1>Dashboard</h1>
      <button type="button" onClick={props.onRefresh}>
        Refresh
      </button>
      {props.content}
    </main>
  ),
)
