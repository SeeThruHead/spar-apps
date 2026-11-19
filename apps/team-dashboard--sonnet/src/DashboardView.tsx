import { Schema } from "effect"
import { Props, View } from "spar"

export const LoadingView = View.make("LoadingView", {}, () => <span role="status">Loading</span>)

export const TextBodyView = View.make(
  "TextBodyView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <p>{text}</p>,
)

export const ItemView = View.make(
  "ItemView",
  { item: Props.Reactive(Schema.String) },
  ({ item }) => <li>{item}</li>,
)

export const ListBodyView = View.make("ListBodyView", { rows: Props.Element }, ({ rows }) => (
  <ul>{rows}</ul>
))

export const PanelView = View.make(
  "PanelView",
  { title: Schema.String, loading: Props.Element, body: Props.Element },
  ({ title, loading, body }) => (
    <section role="region" aria-label={title}>
      <h2>{title}</h2>
      {loading}
      {body}
    </section>
  ),
)

export const DashboardView = View.make(
  "DashboardView",
  {
    state: Props.Reactive(Schema.String),
    onRefresh: Props.Action,
    profile: Props.Element,
    team: Props.Element,
    notifications: Props.Element,
    billing: Props.Element,
    activity: Props.Element,
  },
  ({ state, onRefresh, profile, team, notifications, billing, activity }) => (
    <main>
      <h1>Dashboard</h1>
      <p role="status" aria-label="Dashboard state">
        {state}
      </p>
      <button onClick={onRefresh}>Refresh</button>
      {profile}
      {team}
      {notifications}
      {billing}
      {activity}
    </main>
  ),
)
