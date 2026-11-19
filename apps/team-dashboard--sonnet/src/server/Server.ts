import { Context, Effect, Layer } from "effect"
import type { Activity, Billing, Me, Notifications, Team } from "../api.ts"

const delay = "300 millis"

export class Server extends Context.Service<
  Server,
  {
    readonly me: Effect.Effect<Me>
    readonly team: (teamId: string) => Effect.Effect<Team>
    readonly notifications: Effect.Effect<Notifications>
    readonly billing: Effect.Effect<Billing>
    readonly activity: Effect.Effect<Activity>
  }
>()("dashboard/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      me: Effect.as(Effect.sleep(delay), { name: "Ada Lovelace", teamId: "core" }),
      team: () => Effect.as(Effect.sleep(delay), { name: "Core team", members: 7 }),
      notifications: Effect.as(Effect.sleep(delay), { unread: 4 }),
      billing: Effect.as(Effect.sleep(delay), { plan: "Team", renews: "1 March" }),
      activity: Effect.as(Effect.sleep(delay), {
        items: ["Deployed api", "Merged the router", "Closed 3 tickets"],
      }),
    }),
  )
}
