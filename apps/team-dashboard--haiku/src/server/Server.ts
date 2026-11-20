import { Context, Effect, Layer } from "effect"
import type { Activity, Billing, Me, Notifications, Team } from "../api.ts"
import { DashboardUnavailable } from "../api.ts"

const me: Me = { name: "Ada Lovelace", teamId: "core" }

const core: Team = { name: "Core team", members: 7 }

const notifications: Notifications = { unread: 4 }

const billing: Billing = { plan: "Team", renews: "1 March" }

const activity: Activity = { items: ["Deployed api", "Merged the router", "Closed 3 tickets"] }

export class Server extends Context.Service<
  Server,
  {
    readonly me: Effect.Effect<Me>
    readonly team: (teamId: string) => Effect.Effect<Team, DashboardUnavailable>
    readonly notifications: Effect.Effect<Notifications>
    readonly billing: Effect.Effect<Billing>
    readonly activity: Effect.Effect<Activity>
  }
>()("team-dashboard/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      me: Effect.as(Effect.sleep("300 millis"), me),
      team: Effect.fn("Server.team")(function* (teamId: string) {
        yield* Effect.sleep("300 millis")

        if (teamId !== "core") return yield* new DashboardUnavailable()

        return core
      }),
      notifications: Effect.as(Effect.sleep("300 millis"), notifications),
      billing: Effect.as(Effect.sleep("300 millis"), billing),
      activity: Effect.as(Effect.sleep("300 millis"), activity),
    }),
  )
}
