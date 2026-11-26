import { Context, Effect, Layer } from "effect"
import { answerOf } from "../orders.ts"
import type { OrdersAnswer, OrdersInput } from "../orders.ts"

export class OrdersServer extends Context.Service<
  OrdersServer,
  { readonly orders: (input: OrdersInput) => Effect.Effect<OrdersAnswer> }
>()("orders/OrdersServer") {
  static readonly layer = Layer.succeed(
    OrdersServer,
    OrdersServer.of({
      orders: (input) => Effect.map(Effect.sleep("150 millis"), () => answerOf(input)),
    }),
  )
}
