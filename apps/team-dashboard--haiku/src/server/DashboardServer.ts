import { Context, Effect, Layer } from "effect"
import type { ActivityFeed, BillingInfo, Notifications, Person, TeamInfo } from "../data.ts"

export class DashboardServer extends Context.Service<
  DashboardServer,
  {
    readonly me: Effect.Effect<Person>
    readonly team: (teamId: string) => Effect.Effect<TeamInfo>
    readonly notifications: Effect.Effect<Notifications>
    readonly billing: Effect.Effect<BillingInfo>
    readonly activity: Effect.Effect<ActivityFeed>
  }
>()("team-dashboard/DashboardServer") {
  static readonly layer = Layer.succeed(
    DashboardServer,
    DashboardServer.of({
      me: Effect.as(Effect.sleep("300 millis"), { name: "Ada Lovelace", teamId: "core" }),
      team: (_teamId: string) =>
        Effect.as(Effect.sleep("300 millis"), { name: "Core team", members: 7 }),
      notifications: Effect.as(Effect.sleep("300 millis"), { unread: 4 }),
      billing: Effect.as(Effect.sleep("300 millis"), { plan: "Team", renews: "1 March" }),
      activity: Effect.as(Effect.sleep("300 millis"), {
        items: ["Deployed api", "Merged the router", "Closed 3 tickets"],
      }),
    }),
  )
}
