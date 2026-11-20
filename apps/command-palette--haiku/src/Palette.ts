import { Effect, Option, Schema, pipe } from "effect"
import { Handle, Overlay, Props, Reactive, UiState, View } from "spar"
import { CommandRowView, PaletteView } from "./PaletteView.tsx"
import { WorkspaceStore } from "./WorkspaceStore.ts"

const PaletteState = Schema.Struct({
  filter: Schema.String,
  active: Schema.Int,
})

type PaletteState = typeof PaletteState.Type

type Row = { readonly name: string; readonly selected: string }

const CommandRow = View.taking(
  {
    name: Schema.String,
    selected: Props.Reactive(Schema.String),
    onRun: Props.Callback(Schema.String),
  },
  (outer) => Effect.succeed({ name: outer.name, selected: outer.selected, onRun: outer.onRun }),
)(CommandRowView)

const shownBy = <C extends { readonly name: string }>(
  commands: ReadonlyArray<C>,
  text: string,
): ReadonlyArray<C> => {
  const query = text.trim().toLowerCase()

  return commands.filter((command) => command.name.toLowerCase().includes(query))
}

const movedBy = (count: number, active: number, step: number): number =>
  count === 0 ? 0 : (active + step + count) % count

const PaletteComponent = View.taking(
  { close: Props.Action },
  Effect.fnUntraced(function* ({ close }) {
    const store = yield* WorkspaceStore
    const palette = yield* UiState.make("palette", PaletteState, { filter: "", active: 0 })
    const filterField = yield* Handle.make

    const commands = [
      { name: "New file", run: store.commands.fileCreated() },
      { name: "Open settings", run: store.commands.settingsOpened() },
      { name: "Toggle theme", run: store.commands.themeToggled() },
      { name: "Sign out", run: store.commands.signedOut() },
    ]

    const runNamed = (name: string) =>
      Option.match(Option.fromNullishOr(commands.find((command) => command.name === name)), {
        onNone: () => Effect.void,
        onSome: (command) => [command.run, close],
      })

    const runActive = Effect.flatMap(palette.get, (now) =>
      Option.match(Option.fromNullishOr(shownBy(commands, now.filter)[now.active]), {
        onNone: () => Effect.void,
        onSome: (command) => command.run,
      }),
    )

    const moveBy = (step: number) =>
      UiState.update(palette, (now: PaletteState): PaletteState => ({
        ...now,
        active: movedBy(shownBy(commands, now.filter).length, now.active, step),
      }))

    const onFilter = (text: string) =>
      UiState.update(
        palette,
        (now: PaletteState): PaletteState => ({ ...now, filter: text, active: 0 }),
      )

    const onKey = (key: string) => {
      switch (key) {
        case "ArrowDown":
          return moveBy(1)
        case "ArrowUp":
          return moveBy(-1)
        case "Enter":
          return [runActive, close]
        default:
          return Effect.void
      }
    }

    const rowsOf = (now: PaletteState): ReadonlyArray<Row> =>
      shownBy(commands, now.filter).map((command, index) => ({
        name: command.name,
        selected: index === now.active ? "true" : "false",
      }))

    const options = yield* pipe(
      Reactive.map(palette, rowsOf),
      Reactive.mapBy(
        (row: Row) => row.name,
        CommandRow,
        (item, name) => ({
          name,
          selected: Reactive.map(item, (row) => row.selected),
          onRun: runNamed,
        }),
      ),
    )

    const empty = Reactive.map(palette, (now) =>
      shownBy(commands, now.filter).length === 0 ? "No matching commands" : "",
    )

    yield* Overlay.modal({ onDismiss: close, initialFocus: filterField })

    return {
      filter: Reactive.map(palette, (now) => now.filter),
      filterField,
      onFilter,
      onKey,
      options,
      empty,
    }
  }),
)(PaletteView)

export const Palette = View.portal(PaletteComponent)
