import { Effect, Schema } from "effect"
import {
  Events,
  For,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withHandlers,
  withStore,
  withUiState,
} from "spar"
import { CommandPalette } from "./CommandPalette.tsx"
import { type CommandName, WorkspaceStore } from "./WorkspaceStore.ts"

export const Root = compose(
  withStore(WorkspaceStore, (store) => ({
    files: store.select.files,
    themeLine: Reactive.map(store.select.theme, (theme) => `Theme: ${theme}`),
    accountLine: Reactive.map(store.select.signedIn, (on) =>
      on ? "Signed in as Ada Lovelace" : "Signed out",
    ),
    toastVisible: Reactive.map(store.select.toast, (text) => text !== null),
    toastText: Reactive.map(store.select.toast, (text) => text ?? ""),
    runCommand: (name: CommandName) => store.commands.commandRan(name),
  })),
  withUiState("paletteOpen", Schema.Boolean, false),
  withUiState("returnFocus", Schema.Unknown, null),
  withHandlers((props) => {
    const openPalette = Effect.gen(function* () {
      const open = yield* props.paletteOpen.get
      if (open) {
        return
      }
      const focused = yield* Effect.sync(() => document.activeElement)
      yield* UiState.set(props.returnFocus, focused)
      yield* UiState.set(props.paletteOpen, true)
    })
    const closePalette = Effect.gen(function* () {
      const focus = yield* props.returnFocus.get
      yield* UiState.set(props.paletteOpen, false)
      yield* Effect.sync(() => (focus instanceof HTMLElement ? focus.focus() : undefined))
    })
    return {
      openPalette,
      closePalette,
      runFromPalette: (name: CommandName) => Effect.andThen(closePalette, props.runCommand(name)),
    }
  }),
  withEffect((props) =>
    Events.onDocument("keydown", (event) =>
      event.ctrlKey && event.key.toLowerCase() === "k"
        ? Effect.andThen(
            Effect.sync(() => event.preventDefault()),
            props.openPalette,
          )
        : Effect.void,
    ),
  ),
)((props) => (
  <main class="workspace">
    <h1>Workspace</h1>
    <ul aria-label="Files">
      <For each={props.files} by={(file) => file}>
        {(file) => <li>{file}</li>}
      </For>
    </ul>
    <p>{props.themeLine}</p>
    <p>{props.accountLine}</p>
    <button type="button" onClick={props.openPalette}>
      Command palette
    </button>
    <Show when={props.paletteOpen}>
      <CommandPalette onRun={props.runFromPalette} onClose={props.closePalette} />
    </Show>
    <Show when={props.toastVisible}>
      <div role="status" aria-label="Notification" class="toast">
        {props.toastText}
      </div>
    </Show>
  </main>
))
