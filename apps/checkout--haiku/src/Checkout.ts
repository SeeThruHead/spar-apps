import { Effect, Option, Schema, pipe } from "effect"
import { Form, Reactive, Store, View } from "spar"
import type { Line, PlacedOrder } from "./Order.ts"
import { CartStore } from "./CartStore.ts"
import { CartLineView, CheckoutView, OrderLineView } from "./CheckoutView.tsx"
import { ServerOrders } from "./ServerOrders.ts"

const CheckoutForm = Schema.Struct({ email: Schema.String })

const reasonOf = (refused: Option.Option<Store.Refusal>): string =>
  Option.match(refused, {
    onNone: () => "",
    onSome: (refusal) => refusal.reason,
  })

export const Checkout = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* CartStore
    const orders = yield* ServerOrders.ask()
    const form = yield* Form.make(CheckoutForm, { email: "" })

    return {
      lines: yield* pipe(
        store.select.lines,
        Reactive.mapBy(
          (line: Line) => line.name,
          CartLineView,
          (line, name) => ({
            name,
            quantity: Reactive.map(line, (now) => now.quantity),
            onAdd: store.commands.lineAdded(name),
            onRemove: store.commands.lineRemoved(name),
          }),
        ),
      ),
      orders: yield* pipe(
        Reactive.map(orders.value, (all): ReadonlyArray<PlacedOrder> => all ?? []),
        Reactive.mapBy(
          (order: PlacedOrder) => String(order.number),
          OrderLineView,
          (order) => ({
            text: Reactive.map(order, (now) => `Order ${now.number}, $${now.total}`),
          }),
        ),
      ),
      total: store.select.total,
      orderState: store.select.orderState,
      refusal: Reactive.map(store.refused, reasonOf),
      placing: store.select.placing,
      ordersReceived: Reactive.map(orders.value, (all) => all?.length ?? 0),
      field: form.field("email"),
      onSubmit: form.submit((values) => store.commands.placeRequested(values)),
    }
  }),
)(CheckoutView)
