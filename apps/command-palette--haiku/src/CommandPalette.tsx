import { Effect, Schema, pipe } from "effect"
import { Dialog } from "@spar/ui"
import {
  For,
  Props,
  Reactive,
  Show,
  UiState,
  View,
  compose,
  withEffectProps,
  withHandlers,
  withKey,
  withProps,
  withStore,
  withUiState,
} from "spar"
import { WorkspaceStore } from "./WorkspaceStore.ts"

type Command = { readonly id: string; readonly name: string }

type Row = { readonly id: string; readonly name: string; readonly active: boolean }

const commands: ReadonlyArray<Command> = [
  { id: "new-file", name: "New file" },
  { id: "open-settings", name: "Open settings" },
  { id: "toggle-theme", name: "Toggle theme" },
  { id: "sign-out", name: "Sign out" },
]

const shownFor = (text: string): ReadonlyArray<Command> => {
  const wanted = text.trim().toLowerCase()
  return commands.filter((command) => command.name.toLowerCase().includes(wanted))
}

const firstIdFor = (text: string): string => shownFor(text)[0]?.id ?? ""

const stepFrom = (text: string, current: string, step: 1 | -1): string => {
  const shown = shownFor(text)
  const last = shown.length - 1
  const index = shown.findIndex((command) => command.id === current)
  const next = step === 1 ? (index >= last ? 0 : index + 1) : index <= 0 ? last : index - 1
  return shown[next]?.id ?? ""
}

const rowsOf = (text: string, active: string): ReadonlyArray<Row> =>
  shownFor(text).map((command) => ({
    id: command.id,
    name: command.name,
    active: command.id === active,
  }))

const withRows = Effect.fnUntraced(function* (props: {
  readonly filter: UiState.UiState<string>
  readonly active: UiState.UiState<string>
}) {
  const both = yield* Reactive.zip(props.filter, props.active)

  return {
    rows: Reactive.map(both, ([text, active]) => rowsOf(text, active)),
    empty: Reactive.map(both, ([text]) => shownFor(text).length === 0),
  }
})

const PaletteBody = compose(
  withProps({ onClose: Props.Action }),
  withStore(WorkspaceStore, (store) => ({
    ran: store.commands.ran,
    hide: store.tasks.hide(),
  })),
  withUiState("filter", Schema.String, ""),
  withUiState("active", Schema.String, firstIdFor("")),
  withEffectProps(withRows),
  withHandlers((props) => {
    const onPick = (id: string) => [props.onClose, props.ran(id), props.hide]
    return {
      onPick,
      onFilter: (text: string) => [
        UiState.set(props.filter, text),
        UiState.set(props.active, firstIdFor(text)),
      ],
      onDown: Effect.gen(function* () {
        const text = yield* props.filter.get
        const current = yield* props.active.get
        return UiState.set(props.active, stepFrom(text, current, 1))
      }),
      onUp: Effect.gen(function* () {
        const text = yield* props.filter.get
        const current = yield* props.active.get
        return UiState.set(props.active, stepFrom(text, current, -1))
      }),
      onEnter: Effect.gen(function* () {
        const current = yield* props.active.get
        return current === "" ? [] : onPick(current)
      }),
    }
  }),
  withKey("Escape", (props) => props.onClose),
  withKey("ArrowDown", (props) => props.onDown),
  withKey("ArrowUp", (props) => props.onUp),
  withKey("Enter", (props) => props.onEnter),
)((props) => (
  <div class="palette">
    <input
      type="text"
      aria-label="Filter commands"
      value={props.filter}
      onInput={(event) => props.onFilter(event.currentTarget.value)}
    />
    <ul role="listbox" aria-label="Commands">
      <For each={props.rows} by={(row) => row.id}>
        {(row, key) => (
          <li
            role="option"
            aria-selected={Reactive.map(row, (now) => (now.active ? "true" : "false"))}
            onClick={props.onPick(key)}
          >
            {Reactive.map(row, (now) => now.name)}
          </li>
        )}
      </For>
    </ul>
    <Show when={props.empty}>
      <p>No matching commands</p>
    </Show>
  </div>
))

export const withPalette = Effect.fnUntraced(function* (props: {
  readonly open: UiState.UiState<boolean>
}) {
  const onClose = UiState.set(props.open, false)
  const palette = yield* pipe(
    props.open,
    Reactive.when(
      Dialog({ id: "command-palette", title: "Command palette" }, View.child(PaletteBody, { onClose })),
      { onClose },
    ),
  )

  return { palette }
})
