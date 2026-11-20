import { Context, Effect, Layer, Ref } from "effect"
import type { Line, Order, ServerUnreachable } from "../domain.ts"

export class CheckoutServer extends Context.Service<
  CheckoutServer,
  {
    readonly placeOrder: (order: {
      readonly lines: ReadonlyArray<Line>
      readonly total: number
    }) => Effect.Effect<{ readonly number: number }, ServerUnreachable>
    readonly orders: Effect.Effect<ReadonlyArray<Order>, ServerUnreachable>
  }
>()("checkout/Server") {
  static readonly layer = Layer.effect(
    CheckoutServer,
    Effect.gen(function* () {
      const counter = yield* Ref.make(1000)
      const received = yield* Ref.make<ReadonlyArray<Order>>([])

      const placeOrder = Effect.fn("CheckoutServer.placeOrder")(function* (order: {
        readonly lines: ReadonlyArray<Line>
        readonly total: number
      }) {
        yield* Effect.sleep("800 millis")

        const number = yield* Ref.updateAndGet(counter, (last) => last + 1)

        yield* Ref.update(received, (all) => [...all, { number, total: order.total }])

        return { number }
      })

      return CheckoutServer.of({
        placeOrder,
        orders: Ref.get(received),
      })
    }),
  )
}
