import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Build } from "./Build.ts"
import { BuildCalls } from "./BuildCalls.ts"
import { BuildServer } from "./server/BuildServer.ts"

export class BuildServerDown extends Schema.TaggedError<
  BuildServerDown,
  { readonly brand: unique symbol }
>()("BuildServerDown", {}) {
  override get message() {
    return "The build server did not answer."
  }
}

export class BuildsQuery extends Query.Tag<BuildsQuery>()("builds/Builds", {
  input: Schema.Void,
  success: Schema.Array(Build),
  failure: BuildServerDown,
  load: () =>
    Effect.gen(function* () {
      const calls = yield* BuildCalls

      yield* calls.commands.called()

      const server = yield* BuildServer

      return yield* server.getBuilds
    }),
  staleAfter: "1 millis",
}) {}
