import { Context, Effect, Layer, Schema } from "effect"

export const Plan = Schema.Literals(["free", "team", "business"])

export type Plan = typeof Plan.Type

export type Registration = {
  readonly username: string
  readonly email: string
  readonly plan: Plan
}

export class SignupServer extends Context.Service<
  SignupServer,
  {
    readonly available: (username: string) => Effect.Effect<boolean>
    readonly register: (registration: Registration) => Effect.Effect<{ readonly id: string }>
  }
>()("signup/SignupServer") {}

const unavailable = ["taken", "admin", "root"]

export const SignupServerLive = Layer.succeed(
  SignupServer,
  SignupServer.of({
    available: (username) =>
      Effect.as(Effect.sleep("400 millis"), !unavailable.includes(username.toLowerCase())),
    register: () => Effect.as(Effect.sleep("600 millis"), { id: "acct-1" }),
  }),
)
