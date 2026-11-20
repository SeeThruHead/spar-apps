import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { PadStore, size } from "./PadStore.ts"
import { CellView, PadView } from "./PadView.tsx"

const indices: ReadonlyArray<number> = Array.from({ length: size * size }, (_, index) => index)

const labelOf = (index: number): string =>
  `Row ${Math.floor(index / size) + 1}, column ${(index % size) + 1}`

export const Pad = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* PadStore

    return {
      filled: store.select.filled,
      history: store.select.history,
      cannotUndo: store.select.cannotUndo,
      cannotRedo: store.select.cannotRedo,
      onUndo: store.commands.undone(),
      onRedo: store.commands.redone(),
      cells: yield* pipe(
        Reactive.succeed(indices),
        Reactive.mapBy(
          (index: number) => String(index),
          CellView,
          (_index, key) => ({
            label: labelOf(Number(key)),
            pressed: Reactive.map(store.select.cells, (cells) =>
              cells[Number(key)] === true ? "true" : "false",
            ),
            onToggle: store.commands.toggled(Number(key)),
          }),
        ),
      ),
    }
  }),
)(PadView)
