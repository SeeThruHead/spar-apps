import { Effect, Option, Schema, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import {
  DashboardView,
  ItemView,
  ListBodyView,
  LoadingView,
  PanelView,
  TextBodyView,
} from "./DashboardView.tsx"
import {
  ActivityQuery,
  BillingQuery,
  MeQuery,
  NotificationsQuery,
  TeamQuery,
} from "./Queries.ts"

const Loading = View.connect(() => Effect.succeed({}))(LoadingView)

const TextBody = View.taking(
  { text: Props.Reactive(Schema.String) },
  ({ text }) => Effect.succeed({ text }),
)(TextBodyView)

const Item = View.taking(
  { item: Props.Reactive(Schema.String) },
  ({ item }) => Effect.succeed({ item }),
)(ItemView)

const ListBody = View.taking(
  { items: Props.Reactive(Schema.Array(Schema.String)) },
  Effect.fnUntraced(function* ({ items }) {
    const rows = yield* pipe(
      items,
      Reactive.mapBy(
        (item: string) => item,
        Item,
        (item) => ({ item }),
      ),
    )

    return { rows }
  }),
)(ListBodyView)

const TextPanel = View.taking(
  {
    title: Schema.String,
    ready: Props.Reactive(Schema.Boolean),
    text: Props.Reactive(Schema.String),
  },
  Effect.fnUntraced(function* ({ title, ready, text }) {
    const loading = yield* pipe(
      Reactive.map(ready, (now) => !now),
      Reactive.when(Loading, {}),
    )
    const body = yield* pipe(ready, Reactive.when(TextBody, { text }))

    return { title, loading, body }
  }),
)(PanelView)

const ListPanel = View.taking(
  {
    title: Schema.String,
    ready: Props.Reactive(Schema.Boolean),
    items: Props.Reactive(Schema.Array(Schema.String)),
  },
  Effect.fnUntraced(function* ({ title, ready, items }) {
    const loading = yield* pipe(
      Reactive.map(ready, (now) => !now),
      Reactive.when(Loading, {}),
    )
    const body = yield* pipe(ready, Reactive.when(ListBody, { items }))

    return { title, loading, body }
  }),
)(PanelView)

export const Dashboard = View.connect(
  Effect.fnUntraced(function* () {
    const me = yield* MeQuery.ask()
    const team = yield* TeamQuery.ask(
      Reactive.map(me.value, (found) => Option.fromNullishOr(found?.teamId)),
    )
    const notifications = yield* NotificationsQuery.ask()
    const billing = yield* BillingQuery.ask()
    const activity = yield* ActivityQuery.ask()

    const meReady = Reactive.map(me.status, (status) => status === "loaded")
    const teamReady = Reactive.map(team.status, (status) => status === "loaded")
    const notificationsReady = Reactive.map(notifications.status, (status) => status === "loaded")
    const billingReady = Reactive.map(billing.status, (status) => status === "loaded")
    const activityReady = Reactive.map(activity.status, (status) => status === "loaded")

    const first = yield* Reactive.zip(meReady, teamReady)
    const second = yield* Reactive.zip(notificationsReady, billingReady)
    const third = yield* Reactive.zip(second, activityReady)
    const fourth = yield* Reactive.zip(first, third)
    const state = Reactive.map(fourth, ([[meOk, teamOk], [[notificationsOk, billingOk], activityOk]]) =>
      meOk && teamOk && notificationsOk && billingOk && activityOk
        ? "Dashboard ready"
        : "Loading dashboard",
    )

    return {
      state,
      onRefresh: Effect.all(
        [me.refetch, team.refetch, notifications.refetch, billing.refetch, activity.refetch],
        { discard: true },
      ),
      profile: yield* View.child(TextPanel, {
        title: "Profile",
        ready: meReady,
        text: Reactive.map(me.value, (found) => (found ? `Signed in as ${found.name}` : "")),
      }),
      team: yield* View.child(TextPanel, {
        title: "Team",
        ready: teamReady,
        text: Reactive.map(team.value, (found) =>
          found ? `${found.name}, ${found.members} members` : "",
        ),
      }),
      notifications: yield* View.child(TextPanel, {
        title: "Notifications",
        ready: notificationsReady,
        text: Reactive.map(notifications.value, (found) => (found ? `${found.unread} unread` : "")),
      }),
      billing: yield* View.child(TextPanel, {
        title: "Billing",
        ready: billingReady,
        text: Reactive.map(billing.value, (found) =>
          found ? `${found.plan} plan, renews ${found.renews}` : "",
        ),
      }),
      activity: yield* View.child(ListPanel, {
        title: "Activity",
        ready: activityReady,
        items: Reactive.map(activity.value, (found) => found?.items ?? []),
      }),
    }
  }),
)(DashboardView)
