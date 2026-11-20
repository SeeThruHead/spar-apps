import { Context, Effect, Layer, Ref } from "effect"
import type { Build } from "../Build.ts"

const buildsFor = (call: number): ReadonlyArray<Build> => [
  { build: "#101", project: "web-frontend", status: call <= 2 ? "Running" : "Passed" },
  { build: "#102", project: "api-server", status: call <= 4 ? "Running" : "Failed" },
  { build: "#103", project: "docs-site", status: "Running" },
]

export class BuildServer extends Context.Service<
  BuildServer,
  {
    readonly getBuilds: Effect.Effect<ReadonlyArray<Build>>
  }
>()("builds/BuildServer") {
  static readonly layer = Layer.effect(
    BuildServer,
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)

      const getBuilds = Effect.gen(function* () {
        const call = yield* Ref.updateAndGet(calls, (count) => count + 1)

        yield* Effect.sleep("200 millis")

        return buildsFor(call)
      })

      return BuildServer.of({ getBuilds })
    }),
  )
}
