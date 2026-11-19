import { Context, Effect, Layer } from "effect"

export type Me = { readonly name: string; readonly teamId: string }

export type Team = { readonly name: string; readonly members: number }

export type Notifications = { readonly unread: number }

export type Billing = { readonly plan: string; readonly renews: string }

export type Activity = { readonly items: ReadonlyArray<string> }

const answer = <A>(value: A): Effect.Effect<A> => Effect.as(Effect.sleep("300 millis"), value)

export class Server extends Context.Service<
  Server,
  {
    readonly me: () => Effect.Effect<Me>
    readonly team: (teamId: string) => Effect.Effect<Team>
    readonly notifications: () => Effect.Effect<Notifications>
    readonly billing: () => Effect.Effect<Billing>
    readonly activity: () => Effect.Effect<Activity>
  }
>()("dashboard/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      me: () => answer({ name: "Ada Lovelace", teamId: "core" }),
      team: () => answer({ name: "Core team", members: 7 }),
      notifications: () => answer({ unread: 4 }),
      billing: () => answer({ plan: "Team", renews: "1 March" }),
      activity: () =>
        answer({ items: ["Deployed api", "Merged the router", "Closed 3 tickets"] }),
    }),
  )
}
