import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { FinderStore, Selected } from "./FinderStore.ts"
import {
  ChosenView,
  DetailLinesView,
  FinderView,
  LoadingView,
  NoSelectionView,
  StoreRowView,
} from "./FinderView.tsx"
import { storeNames, type StoreName } from "./stores.ts"

const nameOf = (id: number): string => storeNames.find((store) => store.id === id)?.name ?? ""

const StoreRow = View.taking(
  { id: Schema.Int, name: Schema.String },
  Effect.fnUntraced(function* (outer) {
    const store = yield* FinderStore

    return {
      name: outer.name,
      pressed: Reactive.map(
        store.select.selected,
        (chosen): "true" | "false" => (chosen?.id === outer.id ? "true" : "false"),
      ),
      onChoose: store.commands.chosen({ id: outer.id, name: outer.name }),
    }
  }),
)(StoreRowView)

const NoSelection = View.connect(() => Effect.succeed({}))(NoSelectionView)

const Loading = View.connect(() => Effect.succeed({}))(LoadingView)

const DetailLines = View.taking({ selected: Props.Reactive(Schema.NullOr(Selected)) }, ({ selected }) =>
  Effect.succeed({
    address: Reactive.map(selected, (chosen) => chosen?.details?.address ?? ""),
    hours: Reactive.map(selected, (chosen) => chosen?.details?.hours ?? ""),
    phone: Reactive.map(selected, (chosen) => chosen?.details?.phone ?? ""),
  }),
)(DetailLinesView)

const ChosenPanel = View.taking(
  { selected: Props.Reactive(Schema.NullOr(Selected)) },
  Effect.fnUntraced(function* ({ selected }) {
    const loading = yield* pipe(
      Reactive.map(selected, (chosen) => chosen !== null && chosen.details === null),
      Reactive.when(Loading, {}),
    )
    const details = yield* pipe(
      Reactive.map(selected, (chosen) => chosen !== null && chosen.details !== null),
      Reactive.when(DetailLines, { selected }),
    )

    return {
      name: Reactive.map(selected, (chosen) => chosen?.name ?? ""),
      loading,
      details,
    }
  }),
)(ChosenView)

export const Finder = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* FinderStore

    const stores = yield* pipe(
      Reactive.succeed(storeNames),
      Reactive.mapBy(
        (entry: StoreName) => String(entry.id),
        StoreRow,
        (_entry, key: string) => ({ id: Number(key), name: nameOf(Number(key)) }),
      ),
    )
    const none = yield* pipe(
      Reactive.map(store.select.selected, (chosen) => chosen === null),
      Reactive.when(NoSelection, {}),
    )
    const chosen = yield* pipe(
      Reactive.map(store.select.selected, (current) => current !== null),
      Reactive.when(ChosenPanel, { selected: store.select.selected }),
    )

    return {
      served: Reactive.map(store.select.served, (count) => String(count)),
      stores,
      none,
      chosen,
    }
  }),
)(FinderView)
