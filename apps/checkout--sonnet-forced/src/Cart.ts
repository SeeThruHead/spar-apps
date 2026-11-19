import { Effect, Schema, pipe } from "effect"
import { Form, Reactive, View } from "spar"
import { CartStore } from "./CartStore.ts"
import { CartView, LineView } from "./CartView.tsx"
import type { Line } from "./domain.ts"

const Draft = Schema.Struct({ email: Schema.String })

export const Cart = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* CartStore
    const form = yield* Form.make(Draft, { email: "" })

    return {
      lines: yield* pipe(
        store.select.lines,
        Reactive.mapBy(
          (line: Line) => line.name,
          LineView,
          (line, id) => ({
            name: id,
            quantity: Reactive.map(line, (now) => String(now.quantity)),
            onAdd: store.commands.added({ name: id }),
            onRemove: store.commands.removed({ name: id }),
          }),
        ),
      ),
      total: store.select.total,
      field: form.field("email"),
      busy: store.select.busy,
      noError: store.select.noError,
      error: store.select.error,
      orderState: store.select.orderState,
      onSubmit: form.submit(({ email }) => store.commands.orderRequested({ email })),
    }
  }),
)(CartView)
