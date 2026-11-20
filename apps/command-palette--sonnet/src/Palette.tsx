import { Duration, Effect, Schema } from "effect"
import { Events, For, Handle, Reactive, Show, UiState, compose } from "spar"
import { AppStore, filterCommands, type CommandName } from "./AppStore.ts"

type Row = { readonly name: CommandName; readonly selected: boolean }

const withPalette = Effect.fnUntraced(function* () {
  const store = yield* AppStore
  const opener = document.activeElement
  const input = yield* Handle.make
  const filter = yield* UiState.make("filter", Schema.String, "")
  const active = yield* UiState.make("active", Schema.Int, 0)
  const both = yield* Reactive.zip(filter, active)

  yield* Effect.addFinalizer(() =>
    Effect.sync(() => (opener instanceof HTMLElement ? opener.focus() : undefined)),
  )
  yield* Effect.forkScoped(
    Effect.andThen(Effect.sleep(Duration.millis(20)), Handle.focus(input)),
  )

  const rows = Reactive.map(both, ([text, index]): ReadonlyArray<Row> =>
    filterCommands(text).map((name, position) => ({ name, selected: position === index })),
  )

  const keyAction = (event: KeyboardEvent) =>
    Effect.gen(function* () {
      const [text, index] = yield* both.get
      const shown = filterCommands(text)
      const chosen = shown[index]

      if (event.key === "Escape") {
        return yield* store.commands.paletteClosed()
      }
      if (event.key === "Enter" && chosen !== undefined) {
        return yield* store.commands.commandRun(chosen)
      }
      if (event.key === "ArrowDown" && shown.length > 0) {
        return yield* UiState.set(active, (index + 1) % shown.length)
      }
      if (event.key === "ArrowUp" && shown.length > 0) {
        return yield* UiState.set(active, (index - 1 + shown.length) % shown.length)
      }
      return undefined
    })

  yield* Events.onDocument("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
    }
    return keyAction(event)
  })

  return {
    input,
    filter,
    rows,
    empty: Reactive.map(rows, (all) => all.length === 0),
    onFilter: (typed: string) => [UiState.set(filter, typed), UiState.set(active, 0)],
    onPick: (row: Reactive.Reactive<Row>) =>
      Effect.gen(function* () {
        const current = yield* row.get

        return yield* store.commands.commandRun(current.name)
      }),
  }
})

export const Palette = compose(withPalette)((props) => (
  <div class="backdrop">
    <div class="palette" role="dialog" aria-modal="true" aria-label="Command palette">
      <input
        type="text"
        aria-label="Filter commands"
        autocomplete="off"
        ref={props.input}
        value={props.filter}
        onInput={(event) => props.onFilter(event.currentTarget.value)}
      />
      <ul role="listbox" aria-label="Commands">
        <For each={props.rows} by={(row) => row.name}>
          {(row) => (
            <li
              role="option"
              aria-selected={Reactive.map(row, (now) => (now.selected ? "true" : "false"))}
              class={{ option: true, current: Reactive.map(row, (now) => now.selected) }}
              onClick={() => props.onPick(row)}
            >
              {Reactive.map(row, (now) => now.name)}
            </li>
          )}
        </For>
      </ul>
      <Show when={props.empty}>
        <p class="empty">No matching commands</p>
      </Show>
    </div>
  </div>
))
