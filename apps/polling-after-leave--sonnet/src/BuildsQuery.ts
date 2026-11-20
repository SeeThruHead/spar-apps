import { Effect, Schema } from "effect"
import { Query } from "spar"
import { CallsStore } from "./CallsStore.ts"
import { Build, ServerUnreachable } from "./domain.ts"
import { Server } from "./server/Server.ts"

export class BuildsQuery extends Query.Tag<BuildsQuery>()("build/Builds", {
  input: Schema.Void,
  success: Schema.Array(Build),
  failure: ServerUnreachable,
  load: () =>
    Effect.gen(function* () {
      const calls = yield* CallsStore
      const server = yield* Server

      yield* calls.commands.called()

      return yield* server.getBuilds()
    }),
}) {}
