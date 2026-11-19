import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { CheckoutStore } from "./CheckoutStore.ts"
import { AlertView, CartLineView, CheckoutView, OrderRowView } from "./CheckoutView.tsx"
import { Line, Order } from "./domain.ts"

const CartLine = View.taking(
  { id: Schema.String, line: Props.Reactive(Line) },
  Effect.fnUntraced(function* ({ id, line }) {
    const store = yield* CheckoutStore

    return {
      name: id,
      quantity: Reactive.map(line, (now) => now.quantity),
      onAdd: store.commands.quantityChanged({ name: id, by: 1 }),
      onRemove: store.commands.quantityChanged({ name: id, by: -1 }),
    }
  }),
)(CartLineView)

const OrderRow = View.taking(
  { id: Schema.String, order: Props.Reactive(Order) },
  ({ order }) =>
    Effect.succeed({
      text: Reactive.map(order, (now) => `Order ${now.number}, $${now.total}`),
    }),
)(OrderRowView)

const Alert = View.taking(
  { message: Props.Reactive(Schema.String) },
  ({ message }) => Effect.succeed({ message }),
)(AlertView)

export const Checkout = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* CheckoutStore

    return {
      lines: yield* pipe(
        store.select.lines,
        Reactive.mapBy(
          (line: Line) => line.name,
          CartLine,
          (line, id) => ({ id, line }),
        ),
      ),
      total: store.select.total,
      email: store.select.email,
      onEmail: store.commands.emailChanged,
      onSubmit: store.commands.orderRequested(),
      busy: store.select.busy,
      alert: yield* pipe(
        store.select.hasMessage,
        Reactive.when(Alert, { message: store.select.message }),
      ),
      orderState: store.select.orderState,
      received: store.select.received,
      orders: yield* pipe(
        store.select.orders,
        Reactive.mapBy(
          (order: Order) => String(order.number),
          OrderRow,
          (order, id) => ({ id, order }),
        ),
      ),
    }
  }),
)(CheckoutView)
