import { Effect, Option, pipe } from "effect"
import { Query, Reactive, View } from "spar"
import {
  ActivityItemView,
  ActivityListView,
  DashboardView,
  LoadingView,
  TextView,
} from "./DashboardView.tsx"
import {
  ActivityQuery,
  BillingQuery,
  MeQuery,
  NotificationsQuery,
  TeamQuery,
} from "./queries.ts"

const isLoaded = (status: Query.Status): boolean => status === "loaded"

const isNotLoaded = (status: Query.Status): boolean => status !== "loaded"

export const Dashboard = View.connect(
  Effect.fnUntraced(function* () {
    const me = yield* MeQuery.ask()
    const team = yield* TeamQuery.ask(
      Reactive.map(me.value, (now) => Option.fromNullishOr(now?.teamId)),
    )
    const notifications = yield* NotificationsQuery.ask(
      Reactive.map(team.value, (now) => Option.map(Option.fromNullishOr(now), (): void => undefined)),
    )
    const billing = yield* BillingQuery.ask(
      Reactive.map(notifications.value, (now) =>
        Option.map(Option.fromNullishOr(now), (): void => undefined),
      ),
    )
    const activity = yield* ActivityQuery.ask(
      Reactive.map(billing.value, (now) => Option.map(Option.fromNullishOr(now), (): void => undefined)),
    )

    const meLoaded = Reactive.map(me.status, isLoaded)
    const teamLoaded = Reactive.map(team.status, isLoaded)
    const notificationsLoaded = Reactive.map(notifications.status, isLoaded)
    const billingLoaded = Reactive.map(billing.status, isLoaded)
    const activityLoaded = Reactive.map(activity.status, isLoaded)

    const first = yield* Reactive.zip(meLoaded, teamLoaded)
    const second = yield* Reactive.zip(first, notificationsLoaded)
    const third = yield* Reactive.zip(second, billingLoaded)
    const everything = yield* Reactive.zip(third, activityLoaded)
    const ready = Reactive.map(
      everything,
      ([[[[a, b], c], d], e]): boolean => a && b && c && d && e,
    )

    const profileText = Reactive.map(me.value, (now) => `Signed in as ${now?.name ?? ""}`)
    const teamText = Reactive.map(
      team.value,
      (now) => `${now?.name ?? ""}, ${now?.members ?? 0} members`,
    )
    const notificationsText = Reactive.map(notifications.value, (now) => `${now?.unread ?? 0} unread`)
    const billingText = Reactive.map(
      billing.value,
      (now) => `${now?.plan ?? ""} plan, renews ${now?.renews ?? ""}`,
    )
    const activityItems = Reactive.map(activity.value, (now) => now?.items ?? [])

    const activityRows = yield* pipe(
      activityItems,
      Reactive.mapBy(
        (item: string) => item,
        ActivityItemView,
        (text) => ({ text }),
      ),
    )

    return {
      state: Reactive.map(ready, (done): string => (done ? "Dashboard ready" : "Loading dashboard")),
      onRefresh: Effect.all([me.refetch, team.refetch, notifications.refetch, billing.refetch, activity.refetch], {
        discard: true,
      }),
      profile: yield* pipe(meLoaded, Reactive.when(TextView, { text: profileText })),
      profileLoading: yield* pipe(
        Reactive.map(me.status, isNotLoaded),
        Reactive.when(LoadingView, { message: "Loading" }),
      ),
      team: yield* pipe(teamLoaded, Reactive.when(TextView, { text: teamText })),
      teamLoading: yield* pipe(
        Reactive.map(team.status, isNotLoaded),
        Reactive.when(LoadingView, { message: "Loading" }),
      ),
      notifications: yield* pipe(
        notificationsLoaded,
        Reactive.when(TextView, { text: notificationsText }),
      ),
      notificationsLoading: yield* pipe(
        Reactive.map(notifications.status, isNotLoaded),
        Reactive.when(LoadingView, { message: "Loading" }),
      ),
      billing: yield* pipe(billingLoaded, Reactive.when(TextView, { text: billingText })),
      billingLoading: yield* pipe(
        Reactive.map(billing.status, isNotLoaded),
        Reactive.when(LoadingView, { message: "Loading" }),
      ),
      activity: yield* pipe(
        activityLoaded,
        Reactive.when(ActivityListView, { rows: activityRows }),
      ),
      activityLoading: yield* pipe(
        Reactive.map(activity.status, isNotLoaded),
        Reactive.when(LoadingView, { message: "Loading" }),
      ),
    }
  }),
)(DashboardView)
