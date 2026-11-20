import { Effect, Option, Schema, pipe } from "effect"
import { Form, Props, Reactive, Store, View } from "spar"
import { CartLineView, CartView, NoticeView } from "./CartView.tsx"
import { CartStore } from "./CartStore.ts"
import { Line } from "./server/Server.ts"

const Checkout = Schema.Struct({
  email: Schema.String.check(
    Schema.makeFilter((email) => email.includes("@") || "Email must contain @"),
  ),
})

const told = (refused: Option.Option<Store.Refusal>): string =>
  Option.match(refused, { onNone: () => "", onSome: (refusal) => refusal.reason })

const Notice = View.taking({ message: Props.Reactive(Schema.String) }, (outer) =>
  Effect.succeed(outer),
)(NoticeView)

export const Cart = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* CartStore
    const form = yield* Form.make(Checkout, { email: "" })
    const refusal = Reactive.map(store.refused, told)

    return {
      rows: yield* pipe(
        store.select.lines,
        Reactive.mapBy(
          (line: Line) => line.name,
          CartLineView,
          (line, name) => ({
            name,
            quantity: Reactive.map(line, (now) => now.quantity),
            onAdd: store.commands.added({ name }),
            onRemove: store.commands.removed({ name }),
          }),
        ),
      ),
      total: store.select.total,
      placing: store.select.placing,
      orderState: store.select.orderState,
      field: form.field("email"),
      notice: yield* pipe(
        Reactive.map(refusal, (text) => text !== ""),
        Reactive.when(Notice, { message: refusal }),
      ),
      onSubmit: form.submit(() => store.commands.placeRequested()),
    }
  }),
)(CartView)
