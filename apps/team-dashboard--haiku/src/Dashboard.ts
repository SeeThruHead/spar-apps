import { Effect, Option, pipe } from "effect"
import { Reactive, View } from "spar"
import {
  ActivityItemView,
  ActivityListView,
  DashboardView,
  StatusView,
  TextView,
} from "./DashboardView.tsx"
import { ActivityQuery, BillingQuery, MeQuery, NotificationsQuery, TeamQuery } from "./queries.ts"

export const Dashboard = View.connect(
  Effect.fnUntraced(function* () {
    const me = yield* MeQuery.ask()
    const team = yield* TeamQuery.ask(
      Reactive.map(me.value, (found) => Option.fromNullishOr(found?.teamId)),
    )
    const notifications = yield* NotificationsQuery.ask(
      Reactive.map(team.value, (found) => Option.map(Option.fromNullishOr(found), () => undefined)),
    )
    const billing = yield* BillingQuery.ask(
      Reactive.map(notifications.value, (found) =>
        Option.map(Option.fromNullishOr(found), () => undefined),
      ),
    )
    const activity = yield* ActivityQuery.ask(
      Reactive.map(billing.value, (found) => Option.map(Option.fromNullishOr(found), () => undefined)),
    )

    const profileLoading = yield* pipe(
      Reactive.map(me.value, (found) => found === null),
      Reactive.when(StatusView, { text: "Loading" }),
    )
    const profileLoaded = yield* pipe(
      Reactive.map(me.value, (found) => found !== null),
      Reactive.when(TextView, {
        text: Reactive.map(me.value, (found) =>
          found === null ? "" : `Signed in as ${found.name}`,
        ),
      }),
    )

    const teamLoading = yield* pipe(
      Reactive.map(team.value, (found) => found === null),
      Reactive.when(StatusView, { text: "Loading" }),
    )
    const teamLoaded = yield* pipe(
      Reactive.map(team.value, (found) => found !== null),
      Reactive.when(TextView, {
        text: Reactive.map(team.value, (found) =>
          found === null ? "" : `${found.name}, ${found.members} members`,
        ),
      }),
    )

    const notificationsLoading = yield* pipe(
      Reactive.map(notifications.value, (found) => found === null),
      Reactive.when(StatusView, { text: "Loading" }),
    )
    const notificationsLoaded = yield* pipe(
      Reactive.map(notifications.value, (found) => found !== null),
      Reactive.when(TextView, {
        text: Reactive.map(notifications.value, (found) =>
          found === null ? "" : `${found.unread} unread`,
        ),
      }),
    )

    const billingLoading = yield* pipe(
      Reactive.map(billing.value, (found) => found === null),
      Reactive.when(StatusView, { text: "Loading" }),
    )
    const billingLoaded = yield* pipe(
      Reactive.map(billing.value, (found) => found !== null),
      Reactive.when(TextView, {
        text: Reactive.map(billing.value, (found) =>
          found === null ? "" : `${found.plan} plan, renews ${found.renews}`,
        ),
      }),
    )

    const activityRows = yield* pipe(
      Reactive.map(activity.value, (found) => found?.items ?? []),
      Reactive.mapBy((item: string) => item, ActivityItemView, (item) => ({ text: item })),
    )
    const activityLoading = yield* pipe(
      Reactive.map(activity.value, (found) => found === null),
      Reactive.when(StatusView, { text: "Loading" }),
    )
    const activityLoaded = yield* pipe(
      Reactive.map(activity.value, (found) => found !== null),
      Reactive.when(ActivityListView, { rows: activityRows }),
    )

    const meDone = Reactive.map(me.status, (now) => now === "loaded")
    const teamDone = Reactive.map(team.status, (now) => now === "loaded")
    const notificationsDone = Reactive.map(notifications.status, (now) => now === "loaded")
    const billingDone = Reactive.map(billing.status, (now) => now === "loaded")
    const activityDone = Reactive.map(activity.status, (now) => now === "loaded")

    const meAndTeam = yield* Reactive.zip(meDone, teamDone)
    const notificationsAndBilling = yield* Reactive.zip(notificationsDone, billingDone)
    const firstFour = yield* Reactive.zip(meAndTeam, notificationsAndBilling)
    const everything = yield* Reactive.zip(firstFour, activityDone)
    const state = Reactive.map(everything, ([[[meOk, teamOk], [notificationsOk, billingOk]], activityOk]) =>
      meOk && teamOk && notificationsOk && billingOk && activityOk
        ? "Dashboard ready"
        : "Loading dashboard",
    )

    const refresh = Effect.asVoid(
      Effect.all(
        [me.refetch, team.refetch, notifications.refetch, billing.refetch, activity.refetch],
        { concurrency: "unbounded" },
      ),
    )

    return {
      state,
      profileLoading,
      profileLoaded,
      teamLoading,
      teamLoaded,
      notificationsLoading,
      notificationsLoaded,
      billingLoading,
      billingLoaded,
      activityLoading,
      activityLoaded,
      onRefresh: refresh,
    }
  }),
)(DashboardView)
