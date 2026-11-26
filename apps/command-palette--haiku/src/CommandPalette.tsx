import { Effect, Schema, pipe } from "effect"
import {
  For,
  Handle,
  Overlay,
  Props,
  Reactive,
  Show,
  UiState,
  View,
  compose,
  withEffect,
  withEffectProps,
  withKey,
  withProps,
  withStore,
  withUiState,
} from "spar"
import { WorkspaceStore } from "./WorkspaceStore.ts"

export const CommandPalette = pipe(
  compose(
    withProps({ open: Props.State(Schema.Boolean) }),
    withStore(WorkspaceStore, (store) => ({
      newFile: store.commands.fileCreated(),
      settings: store.commands.settingsOpened(),
      toggle: store.commands.themeToggled(),
      signOut: store.commands.signedOut(),
      expire: store.tasks.toastExpires(),
    })),
    withUiState("filter", Schema.String, ""),
    withUiState("active", Schema.Int, 0),
    withEffectProps(
      Effect.fnUntraced(function* (props) {
        const input = yield* Handle.make
        const dismiss = Effect.gen(function* () {
          yield* UiState.set(props.open, false)
        })

        const runCommand = (command: Effect.Effect<void>) =>
          Effect.gen(function* () {
            yield* command
            yield* props.expire
            yield* UiState.set(props.open, false)
          })

        const entries = [
          { name: "New file", run: runCommand(props.newFile) },
          { name: "Open settings", run: runCommand(props.settings) },
          { name: "Toggle theme", run: runCommand(props.toggle) },
          { name: "Sign out", run: runCommand(props.signOut) },
        ]

        const runNamed = (name: string) =>
          Effect.flatMap(
            Effect.succeed(entries.find((entry) => entry.name === name)),
            (found) => (found === undefined ? Effect.void : found.run),
          )

        const matching = (text: string, now: number) =>
          entries
            .filter((entry) => entry.name.toLowerCase().includes(text.trim().toLowerCase()))
            .map((entry, index) => ({
              name: entry.name,
              selected: index === now,
              run: entry.run,
            }))

        const pairs = yield* Reactive.zip(props.filter, props.active)
        const rows = Reactive.map(pairs, ([text, now]) => matching(text, now))
        const empty = Reactive.map(rows, (list) => list.length === 0)

        const onFilter = (typed: string) => [
          UiState.set(props.filter, typed),
          UiState.set(props.active, 0),
        ]

        const onNext = Effect.gen(function* () {
          const list = yield* rows.get
          const now = yield* props.active.get
          return UiState.set(props.active, list.length === 0 ? 0 : (now + 1) % list.length)
        })

        const onPrevious = Effect.gen(function* () {
          const list = yield* rows.get
          const now = yield* props.active.get
          return UiState.set(
            props.active,
            list.length === 0 ? 0 : (now - 1 + list.length) % list.length,
          )
        })

        const onEnter = Effect.gen(function* () {
          const list = yield* rows.get
          const chosen = list.find((row) => row.selected)
          return chosen === undefined ? Effect.void : runNamed(chosen.name)
        })

        return {
          input,
          dismiss,
          rows,
          empty,
          onFilter,
          onNext,
          onPrevious,
          onEnter,
          onRunNamed: runNamed,
        }
      }),
    ),
    withEffect((props) =>
      Overlay.modal({ onDismiss: props.dismiss, initialFocus: props.input }),
    ),
    withKey("ArrowDown", (props) => props.onNext),
    withKey("ArrowUp", (props) => props.onPrevious),
    withKey("Enter", (props) => props.onEnter),
  )((props) => (
    <div role="dialog" aria-label="Command palette" class="palette">
      <input
        ref={props.input}
        type="text"
        role="textbox"
        aria-label="Filter commands"
        value={props.filter}
        onInput={(event) => props.onFilter(event.currentTarget.value)}
      />
      <ul role="listbox" aria-label="Commands">
        <For each={props.rows} by={(row) => row.name}>
          {(row, key) => (
            <li
              role="option"
              aria-selected={Reactive.map(row, (now) => (now.selected ? "true" : "false"))}
              onClick={props.onRunNamed(key)}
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
  )),
  View.portal,
)
