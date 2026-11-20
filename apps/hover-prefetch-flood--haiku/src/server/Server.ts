import { Context, Effect, Layer } from "effect"
import { cardOf } from "../people.ts"
import type { Card } from "../people.ts"

type ServerShape = {
  readonly getCard: (id: number) => Effect.Effect<Card>
}

const service: ServerShape = {
  getCard: (id) => Effect.as(Effect.sleep("300 millis"), cardOf(id)),
}

export class Server extends Context.Service<Server, ServerShape>()("people/Server") {
  static readonly layer = Layer.succeed(Server, service)
}
