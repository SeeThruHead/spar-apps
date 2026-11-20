import { Context, Effect, Layer, Option, Ref } from "effect"

export type Order = { readonly id: number; readonly status: "Placed" }

export type Stage = "Placed" | "Packed" | "Shipped" | "Delivered"

const stages: ReadonlyArray<Stage> = ["Placed", "Packed", "Shipped", "Delivered"]

export class Server extends Context.Service<
  Server,
  {
    readonly getOrder: Effect.Effect<Order>
    readonly nextEvent: Effect.Effect<Option.Option<Stage>>
    readonly cancelOrder: (id: number) => Effect.Effect<{ readonly ok: boolean }>
  }
>()("order/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const stage = yield* Ref.make(0)
      const cancelled = yield* Ref.make(false)

      const finished = Effect.gen(function* () {
        const index = yield* Ref.get(stage)
        const stopped = yield* Ref.get(cancelled)
        return stopped || index >= stages.length - 1
      })

      const getOrder = Effect.gen(function* () {
        yield* Effect.sleep("300 millis")
        yield* Ref.set(stage, 0)
        return { id: 1042, status: "Placed" } as const
      })

      const nextEvent = Effect.gen(function* () {
        const doneBefore = yield* finished
        if (doneBefore) return Option.none<Stage>()
        yield* Effect.sleep("2000 millis")
        const doneAfter = yield* finished
        if (doneAfter) return Option.none<Stage>()
        const next = yield* Ref.updateAndGet(stage, (index) => index + 1)
        return Option.fromNullishOr(stages[next])
      })

      const cancelOrder = (_id: number) =>
        Effect.gen(function* () {
          yield* Ref.set(cancelled, true)
          yield* Effect.sleep("500 millis")
          return { ok: true }
        })

      return Server.of({ getOrder, nextEvent, cancelOrder })
    }),
  )
}
