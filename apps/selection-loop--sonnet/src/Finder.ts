import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { FinderStore, stores } from "./FinderStore.ts"
import type { StoreSummary } from "./FinderStore.ts"
import {
  DetailView,
  LinesView,
  LoadingView,
  NoneView,
  PageView,
  RegionView,
  StoreRowView,
} from "./FinderView.tsx"

const Detail = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* FinderStore

    return {
      name: store.select.name,
      loading: yield* pipe(store.select.loading, Reactive.when(LoadingView, {})),
      lines: yield* pipe(
        store.select.loaded,
        Reactive.when(LinesView, {
          address: store.select.address,
          hours: store.select.hours,
          phone: store.select.phone,
        }),
      ),
    }
  }),
)(DetailView)

const Region = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* FinderStore

    return {
      none: yield* pipe(store.select.noSelection, Reactive.when(NoneView, {})),
      detail: yield* pipe(store.select.hasSelection, Reactive.when(Detail, {})),
    }
  }),
)(RegionView)

export const Finder = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* FinderStore

    return {
      served: store.select.served,
      rows: yield* pipe(
        Reactive.succeed(stores),
        Reactive.mapBy(
          (summary: StoreSummary) => String(summary.id),
          StoreRowView,
          (summary, id) => ({
            name: Reactive.map(summary, (now) => now.name),
            pressed: Reactive.map(store.select.selectedId, (selected) =>
              selected === Number(id) ? ("true" as const) : ("false" as const),
            ),
            onSelect: store.commands.selected({ id: Number(id) }),
          }),
        ),
      ),
      region: yield* View.child(Region, {}),
    }
  }),
)(PageView)
