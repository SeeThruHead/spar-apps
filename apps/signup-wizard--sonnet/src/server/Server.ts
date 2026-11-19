import { Context, Effect, Layer } from "effect"

export type Registration = {
  readonly username: string
  readonly email: string
  readonly plan: string
}

export type Account = { readonly id: string }

const unavailable = new Set(["taken", "admin", "root"])

export class Server extends Context.Service<
  Server,
  {
    readonly available: (username: string) => Effect.Effect<boolean>
    readonly register: (registration: Registration) => Effect.Effect<Account>
  }
>()("signup/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.succeed(
      Server.of({
        available: (username) =>
          Effect.as(Effect.sleep("400 millis"), !unavailable.has(username.toLowerCase())),
        register: () => Effect.as(Effect.sleep("600 millis"), { id: "acct-1" }),
      }),
    ),
  )
}
