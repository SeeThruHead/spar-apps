import { Context, Effect, Layer } from "effect"

const unavailable: ReadonlyArray<string> = ["taken", "admin", "root"]

export class Accounts extends Context.Service<
  Accounts,
  {
    readonly available: (username: string) => Effect.Effect<boolean>
    readonly register: (account: {
      readonly username: string
      readonly email: string
      readonly plan: string
    }) => Effect.Effect<{ readonly id: string }>
  }
>()("signup/Accounts") {
  static readonly layer = Layer.succeed(
    Accounts,
    Accounts.of({
      available: (username) =>
        Effect.as(Effect.sleep("400 millis"), !unavailable.includes(username.toLowerCase())),
      register: () => Effect.as(Effect.sleep("600 millis"), { id: "acct-1" }),
    }),
  )
}
