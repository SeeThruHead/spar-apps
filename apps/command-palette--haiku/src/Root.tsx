import { Effect, Schema, pipe } from "effect"
import {
  Events,
  For,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withEffectProps,
  withHandlers,
  withStore,
  withUiState,
} from "spar"
import { CommandPalette } from "./CommandPalette.tsx"
import { WorkspaceStore } from "./WorkspaceStore.ts"

export const Root = compose(
  withStore(WorkspaceStore, (store) => ({
    files: store.select.files,
    theme: store.select.theme,
    signedIn: store.select.signedIn,
    toast: store.select.toast,
    hasToast: Reactive.map(store.select.toast, (text) => text !== ""),
  })),
  withUiState("open", Schema.Boolean, false),
  withHandlers((props) => ({
    onOpen: UiState.set(props.open, true),
  })),
  withEffect((props) =>
    Events.onDocument("keydown", (event) =>
      event.ctrlKey && event.key.toLowerCase() === "k"
        ? [Events.cancel(event), UiState.set(props.open, true)]
        : [],
    ),
  ),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const palette = yield* pipe(props.open, Reactive.when(CommandPalette, { open: props.open }))

      return { palette }
    }),
  ),
)((props) => (
  <main class="workspace">
    <h1>Workspace</h1>
    <ul aria-label="Files">
      <For each={props.files} by={(name) => name}>
        {(file) => <li>{Reactive.map(file, (name) => name)}</li>}
      </For>
    </ul>
    <p>{Reactive.map(props.theme, (theme) => `Theme: ${theme}`)}</p>
    <p>{Reactive.map(props.signedIn, (on) => (on ? "Signed in as Ada Lovelace" : "Signed out"))}</p>
    <button type="button" onClick={props.onOpen}>
      Command palette
    </button>
    {props.palette}
    <Show when={props.hasToast}>
      <div role="status" aria-label="Notification">
        {props.toast}
      </div>
    </Show>
  </main>
))
