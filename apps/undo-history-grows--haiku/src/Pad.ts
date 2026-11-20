import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { PadStore } from "./PadStore.ts"
import { CellView, PadView } from "./PadView.tsx"

const indexes = Array.from({ length: 1024 }, (_, index) => index)

const labelOf = (index: number): string =>
  `Row ${Math.floor(index / 32) + 1}, column ${(index % 32) + 1}`

export const Pad = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* PadStore

    const cells = yield* pipe(
      Reactive.succeed(indexes),
      Reactive.mapBy(
        (index: number) => String(index),
        CellView,
        (_item, key) => {
          const index = Number(key)
          const filled = Reactive.map(store.select.cells, (picture) => picture.charAt(index) === "1")

          return {
            label: labelOf(index),
            pressed: Reactive.map(filled, (on) => (on ? "true" : "false")),
            cellClass: Reactive.map(filled, (on) => (on ? "cell filled" : "cell")),
            onToggle: store.commands.toggled({ index }),
          }
        },
      ),
    )

    return {
      filled: store.select.filled,
      history: store.select.historyText,
      undoDisabled: store.select.atStart,
      redoDisabled: store.select.atLast,
      onUndo: store.commands.undone(),
      onRedo: store.commands.redone(),
      cells,
    }
  }),
)(PadView)
