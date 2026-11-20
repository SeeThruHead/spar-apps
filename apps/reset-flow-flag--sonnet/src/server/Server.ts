import { Context, Effect, Layer } from "effect"

export class Server extends Context.Service<
  Server,
  {
    readonly reset: Effect.Effect<"ok">
  }
>()("reset/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      reset: Effect.as(Effect.sleep("2000 millis"), "ok" as const),
    }),
  )
}
