import { Effect, Schema } from "effect"
import { Query } from "spar"
import { CallsStore } from "./CallsStore.ts"
import { Card } from "./people.ts"
import { CardServer } from "./server/CardServer.ts"

export class CardQuery extends Query.Tag<CardQuery>()("people/Card", {
  input: Schema.Int,
  success: Card,
  failure: Schema.Never,
  load: Effect.fnUntraced(function* (id: number) {
    const calls = yield* CallsStore
    const server = yield* CardServer

    yield* calls.commands.made()

    return yield* server.getCard(id)
  }),
}) {}
