import { Context, Effect, Layer } from "effect"

export class Server extends Context.Service<
  Server,
  {
    readonly reset: Effect.Effect<"ok">
  }
>()("counter/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      reset: Effect.as(Effect.sleep("2 seconds"), "ok"),
    }),
  )
}
