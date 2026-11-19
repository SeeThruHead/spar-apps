import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { Server } from "./server/Server.ts"
import { ActivityItemView, DashboardLoadingView, DashboardView } from "./DashboardView.tsx"

export const Dashboard = pipe(
  View.taking(
    { round: Props.Reactive(Schema.Int) },
    Effect.fnUntraced(function* ({ round }) {
      const server = yield* Server
      const me = yield* server.me()
      const team = yield* server.team(me.teamId)
      const notifications = yield* server.notifications()
      const billing = yield* server.billing()
      const activity = yield* server.activity()

      return {
        round,
        profile: `Signed in as ${me.name}`,
        team: `${team.name}, ${team.members} members`,
        notifications: `${notifications.unread} unread`,
        billing: `${billing.plan} plan, renews ${billing.renews}`,
        activity: yield* pipe(
          Reactive.succeed(activity.items),
          Reactive.mapBy(
            (item: string) => item,
            ActivityItemView,
            (item) => ({ text: item }),
          ),
        ),
      }
    }),
  )(DashboardView),
  View.pending(DashboardLoadingView),
)
