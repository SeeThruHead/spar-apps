import { Context, Effect, Layer, Ref } from "effect"
import { buildsAt, ServerUnreachable } from "../domain.ts"
import type { Build } from "../domain.ts"

export class Server extends Context.Service<
  Server,
  {
    readonly getBuilds: () => Effect.Effect<ReadonlyArray<Build>, ServerUnreachable>
  }
>()("build/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)

      const getBuilds = Effect.fn("Server.getBuilds")(function* () {
        const call = yield* Ref.updateAndGet(calls, (count) => count + 1)

        yield* Effect.sleep("200 millis")

        return buildsAt(call)
      })

      return Server.of({ getBuilds })
    }),
  )
}
