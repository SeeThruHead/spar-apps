import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { WorkspaceStore } from "./WorkspaceStore.ts"
import type { Match } from "./WorkspaceStore.ts"
import { OptionView, PaletteView } from "./WorkspaceViews.tsx"

export const Palette = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* WorkspaceStore

    const rows = yield* pipe(
      store.select.matches,
      Reactive.mapBy(
        (match: Match) => match.name,
        OptionView,
        (match, name) => ({
          name,
          selected: Reactive.map(match, (now) => (now.active ? "true" : "false")),
          onPick: store.commands.ran(name),
        }),
      ),
    )

    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === "ArrowDown") return store.commands.moved(1)
      if (event.key === "ArrowUp") return store.commands.moved(-1)
      if (event.key === "Escape") return store.commands.closed()
      if (event.key === "Enter") {
        return Effect.flatMap(store.select.activeName.get, (name) => store.commands.ran(name))
      }

      return []
    }

    return {
      filter: store.select.filter,
      rows,
      empty: store.select.empty,
      onFilter: store.commands.filtered,
      onKeydown,
    }
  }),
)(PaletteView)
