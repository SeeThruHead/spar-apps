import { Context, Effect, Layer, SubscriptionRef } from "effect"
import { cardOf } from "../People.ts"
import type { CardDetails } from "../People.ts"

export class Server extends Context.Service<
  Server,
  {
    readonly calls: SubscriptionRef.SubscriptionRef<number>
    readonly getCard: (id: number) => Effect.Effect<CardDetails>
  }
>()("directory/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const calls = yield* SubscriptionRef.make(0)

      const getCard = (id: number): Effect.Effect<CardDetails> =>
        Effect.gen(function* () {
          yield* SubscriptionRef.update(calls, (count) => count + 1)
          yield* Effect.sleep("300 millis")
          return cardOf(id)
        })

      return Server.of({ calls, getCard })
    }),
  )
}
