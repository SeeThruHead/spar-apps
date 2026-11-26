import { Schema } from "effect"
import {
  Events,
  For,
  Show,
  UiState,
  compose,
  withEffect,
  withHandlers,
  withStore,
  withUiState,
} from "spar"
import { withPalette } from "./CommandPalette.tsx"
import { WorkspaceStore } from "./WorkspaceStore.ts"

export const Workspace = compose(
  withUiState("open", Schema.Boolean, false),
  withHandlers((props) => ({
    onOpen: UiState.set(props.open, true),
  })),
  withEffect((props: { readonly open: UiState.UiState<boolean> }) =>
    Events.onDocument("keydown", (event) =>
      event.ctrlKey && event.key.toLowerCase() === "k"
        ? [Events.cancel(event), UiState.set(props.open, true)]
        : [],
    ),
  ),
  withStore(WorkspaceStore, (store) => ({
    files: store.select.files,
    theme: store.select.theme,
    account: store.select.account,
    hasToast: store.select.hasToast,
    toastText: store.select.toastText,
  })),
  withPalette,
)((props) => (
  <main class="workspace">
    <h1>Workspace</h1>
    <ul aria-label="Files">
      <For each={props.files} by={(file) => file}>
        {(file) => <li>{file}</li>}
      </For>
    </ul>
    <p>{props.theme}</p>
    <p>{props.account}</p>
    <button type="button" onClick={props.onOpen}>
      Command palette
    </button>
    {props.palette}
    <Show when={props.hasToast}>
      <div role="status" aria-label="Notification">
        {props.toastText}
      </div>
    </Show>
  </main>
))
