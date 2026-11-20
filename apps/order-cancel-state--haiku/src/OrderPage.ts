import { Effect, Schema, Stream, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { OrderQuery } from "./OrderQuery.ts"
import { ActivityRowView, OrderPageView } from "./OrderPageView.tsx"
import type { Entry } from "./OrderStore.ts"
import { OrderStore } from "./OrderStore.ts"
import type { Order } from "./server/OrderServer.ts"

const ActivityRow = View.taking({ text: Props.Reactive(Schema.String) }, (outer) =>
  Effect.succeed(outer),
)(ActivityRowView)

export const OrderPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* OrderStore
    const order = yield* OrderQuery.ask()

    yield* Effect.forkScoped(
      Stream.runForEach(
        pipe(
          order.value.changes,
          Stream.filter((found): found is Order => found !== null),
          Stream.take(1),
        ),
        (loaded) => store.commands.orderLoaded(loaded.status),
      ),
    )

    return {
      status: Reactive.map(store.select.status, (status) =>
        status === "Loading" ? "Loading…" : status,
      ),
      cancelDisabled: store.select.cancelDisabled,
      activity: yield* pipe(
        store.select.activity,
        Reactive.mapBy(
          (entry: Entry) => String(entry.n),
          ActivityRow,
          (entry) => ({ text: Reactive.map(entry, (now) => now.text) }),
        ),
      ),
      onCancel: store.commands.cancelRequested(),
    }
  }),
)(OrderPageView)
