import { Effect } from "effect"
import { Events, For, Show, compose, withStore } from "spar"
import { Palette } from "./Palette.tsx"
import { WorkspaceStore } from "./WorkspaceStore.ts"

const withShortcut = Effect.fnUntraced(function* () {
  const store = yield* WorkspaceStore

  yield* Events.onDocument("keydown", (event) =>
    event.ctrlKey && event.key.toLowerCase() === "k"
      ? [Events.cancel(event), store.commands.opened()]
      : [],
  )

  return {}
})

export const Workspace = compose(
  withStore(WorkspaceStore, (store) => ({
    files: store.select.files,
    theme: store.select.themeText,
    account: store.select.accountText,
    open: store.select.open,
    toast: store.select.toast,
    hasToast: store.select.hasToast,
    onOpen: store.commands.opened(),
  })),
  withShortcut,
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
    <Show when={props.open}>
      <Palette />
    </Show>
    <Show when={props.hasToast}>
      <p class="toast" role="status" aria-label="Notification">
        {props.toast}
      </p>
    </Show>
  </main>
))
