import { Effect, Schema } from "effect"
import { Query } from "spar"
import { DirectoryStore } from "./DirectoryStore.ts"
import { Card } from "./people.ts"
import { Server } from "./server/Server.ts"

export class CardQuery extends Query.Tag<CardQuery>()("people/Card", {
  input: Schema.Int,
  success: Card,
  failure: Schema.String,
  load: (id: number) =>
    Effect.gen(function* () {
      const store = yield* Effect.service(DirectoryStore)
      const server = yield* Effect.service(Server)

      yield* store.commands.callMade()

      return yield* server.getCard(id)
    }),
  staleAfter: "1 hour",
}) {}
