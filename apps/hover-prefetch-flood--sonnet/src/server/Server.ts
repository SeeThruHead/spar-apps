import { Context, Effect, Layer } from "effect"
import { cardFor } from "../people.ts"
import type { Card } from "../people.ts"

export class Server extends Context.Service<
  Server,
  {
    readonly getCard: (id: number) => Effect.Effect<Card>
  }
>()("people/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      getCard: (id) => Effect.as(Effect.sleep("300 millis"), cardFor(id)),
    }),
  )
}
