import { Effect, Schema } from "effect"
import {
  For,
  Handle,
  Props,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withHandlers,
  withKey,
  withProps,
  withUiState,
} from "spar"
import { CommandName, commandNames } from "./WorkspaceStore.ts"

const PaletteState = Schema.Struct({
  filter: Schema.String,
  active: Schema.Finite,
})

type PaletteValue = typeof PaletteState.Type

const matching = (filter: string): ReadonlyArray<CommandName> => {
  const wanted = filter.trim().toLowerCase()
  return commandNames.filter((name) => name.toLowerCase().includes(wanted))
}

const stepped = (active: number, step: number, count: number): number =>
  count === 0 ? 0 : ((((active + step) % count) + count) % count)

const activeName = (now: PaletteValue): CommandName | undefined =>
  matching(now.filter).find((_name, index) => index === now.active)

const rowsFor = (now: PaletteValue) =>
  matching(now.filter).map((name, index) => ({
    name,
    selected: index === now.active ? "true" : "false",
  }))

const withInput = () => Effect.map(Handle.make, (input) => ({ input }))

export const CommandPalette = compose(
  withProps({
    onRun: Props.Callback(CommandName),
    onClose: Props.Action,
  }),
  withUiState("palette", PaletteState, { filter: "", active: 0 }),
  withInput,
  withHandlers((props) => ({
    rows: Reactive.map(props.palette, rowsFor),
    onFilter: (text: string) => UiState.set(props.palette, { filter: text, active: 0 }),
    onNext: Effect.gen(function* () {
      const now = yield* props.palette.get
      yield* UiState.set(props.palette, {
        ...now,
        active: stepped(now.active, 1, matching(now.filter).length),
      })
    }),
    onPrevious: Effect.gen(function* () {
      const now = yield* props.palette.get
      yield* UiState.set(props.palette, {
        ...now,
        active: stepped(now.active, -1, matching(now.filter).length),
      })
    }),
    onEnter: Effect.gen(function* () {
      const now = yield* props.palette.get
      const name = activeName(now)
      if (name === undefined) {
        return
      }
      yield* (props.onRun(name) as Effect.Effect<void>)
    }),
  })),
  withKey("Escape", (props) => props.onClose),
  withKey("ArrowDown", (props) => props.onNext),
  withKey("ArrowUp", (props) => props.onPrevious),
  withKey("Enter", (props) => props.onEnter),
  withEffect((props: { readonly input: Handle.Handle }) => Handle.focus(props.input)),
)((props) => (
  <section role="dialog" aria-modal="true" aria-label="Command palette" class="palette">
    <input
      type="text"
      role="textbox"
      aria-label="Filter commands"
      autocomplete="off"
      ref={props.input}
      onInput={(event) => props.onFilter(event.currentTarget.value)}
    />
    <ul role="listbox" aria-label="Commands">
      <For each={props.rows} by={(row) => row.name}>
        {(row, name) => (
          <li
            role="option"
            aria-selected={Reactive.map(row, (now) => now.selected)}
            onClick={() => props.onRun(name as CommandName)}
          >
            {Reactive.map(row, (now) => now.name)}
          </li>
        )}
      </For>
    </ul>
    <Show when={Reactive.map(props.rows, (rows) => rows.length === 0)}>
      <p>No matching commands</p>
    </Show>
  </section>
))
