import { Effect } from "effect"
import { Events, For, Show, compose, withEffect, withStore } from "spar"
import { AppStore } from "./AppStore.ts"
import { Palette } from "./Palette.tsx"

const withShortcut = () =>
  Effect.gen(function* () {
    const store = yield* AppStore

    yield* Events.onDocument("keydown", (event) =>
      event.ctrlKey && event.key.toLowerCase() === "k"
        ? [Events.cancel(event), store.commands.paletteOpened()]
        : [],
    )
  })

export const Workspace = compose(
  withStore(AppStore, (store) => ({
    files: store.select.files,
    theme: store.select.themeText,
    account: store.select.accountText,
    paletteOpen: store.select.paletteOpen,
    hasToast: store.select.hasToast,
    toast: store.select.toastText,
    onOpen: store.commands.paletteOpened(),
  })),
  withEffect(withShortcut),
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
    <Show when={props.paletteOpen}>
      <Palette />
    </Show>
    <Show when={props.hasToast}>
      <p class="toast" role="status" aria-label="Notification">
        {props.toast}
      </p>
    </Show>
  </main>
))
