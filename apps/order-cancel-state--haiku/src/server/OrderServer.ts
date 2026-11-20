import { Context, Deferred, Effect, Layer, Schema, Stream } from "effect"

export const ORDER_ID = 1042

export const Stage = Schema.Literals(["Placed", "Packed", "Shipped", "Delivered", "Cancelled"])

export type Stage = typeof Stage.Type

export const Following = Schema.Literals(["Packed", "Shipped", "Delivered"])

export type Following = typeof Following.Type

export const Order = Schema.Struct({ id: Schema.Int, status: Stage })

export type Order = typeof Order.Type

const following: ReadonlyArray<Following> = ["Packed", "Shipped", "Delivered"]

export class OrderServer extends Context.Service<
  OrderServer,
  {
    readonly getOrder: Effect.Effect<Order>
    readonly statusEvents: Stream.Stream<Following>
    readonly cancelOrder: (id: number) => Effect.Effect<{ readonly ok: boolean }>
  }
>()("order/OrderServer") {
  static readonly layer = Layer.effect(
    OrderServer,
    Effect.gen(function* () {
      const cancelled = yield* Deferred.make<void>()
      const placed: Order = { id: ORDER_ID, status: "Placed" }

      return OrderServer.of({
        getOrder: Effect.as(Effect.sleep("300 millis"), placed),
        statusEvents: Stream.fromIterable(following).pipe(
          Stream.mapEffect((stage) => Effect.as(Effect.sleep("2 seconds"), stage)),
          Stream.interruptWhen(Deferred.await(cancelled)),
        ),
        cancelOrder: () =>
          Effect.andThen(
            Deferred.succeed(cancelled, undefined),
            Effect.as(Effect.sleep("500 millis"), { ok: true }),
          ),
      })
    }),
  )
}
