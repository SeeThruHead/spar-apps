import { Effect, Schema, pipe } from "effect"
import { Reactive, Props, View } from "spar"
import { OrderStore } from "./OrderStore.ts"
import { ActivityItemView, OrderPageView } from "./OrderPageView.tsx"

const Entry = Schema.Struct({ id: Schema.Int, text: Schema.String })

const ActivityItem = View.taking(
  { item: Props.Reactive(Entry) },
  Effect.fnUntraced(function* ({ item }) {
    return { text: Reactive.map(item, (entry) => entry.text) }
  }),
)(ActivityItemView)

export const OrderPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* OrderStore

    yield* store.commands.opened()

    const items = yield* pipe(
      store.select.activity,
      Reactive.mapBy(
        (entry: typeof Entry.Type) => String(entry.id),
        ActivityItem,
        (item) => ({ item }),
      ),
    )

    return {
      status: store.select.statusText,
      disabled: store.select.cancelDisabled,
      items,
      onCancel: store.commands.cancelRequested(),
    }
  }),
)(OrderPageView)
