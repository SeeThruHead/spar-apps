import { Effect, Schema } from "effect"
import {
  Events,
  For,
  Handle,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withHandlers,
  withStore,
  withUiState,
} from "spar"
import { Palette } from "./Palette.tsx"
import { WorkspaceStore } from "./WorkspaceStore.ts"

const Focused = Schema.declare(
  (value: unknown): value is HTMLElement => value instanceof HTMLElement,
)

const focusedElement = (): HTMLElement | null => {
  const active = document.activeElement
  return active instanceof HTMLElement ? active : null
}

const withButton = Effect.fnUntraced(function* () {
  const button = yield* Handle.make
  return { button }
})

export const Workspace = compose(
  withStore(WorkspaceStore, (store) => ({
    files: store.select.files,
    theme: store.select.theme,
    account: store.select.account,
    toast: store.select.toast,
    toastShown: store.select.toastShown,
    newFile: store.commands.newFile(),
    openSettings: store.commands.openSettings(),
    toggleTheme: store.commands.toggleTheme(),
    signOut: store.commands.signOut(),
    hideToast: store.tasks.hideToast(),
  })),
  withUiState("open", Schema.Boolean, false),
  withUiState("returnTo", Schema.NullOr(Focused), null),
  withButton,
  withHandlers((props) => {
    const closePalette = Effect.gen(function* () {
      const element = yield* props.returnTo.get
      yield* UiState.set(props.open, false)
      yield* UiState.set(props.returnTo, null)
      yield* Effect.sync(() => {
        element?.focus()
      })
    })
    const commands = [
      { name: "New file", run: props.newFile },
      { name: "Open settings", run: props.openSettings },
      { name: "Toggle theme", run: props.toggleTheme },
      { name: "Sign out", run: props.signOut },
    ]
    const runNamed = (name: string) => {
      const found = commands.find((command) => command.name === name)
      return found === undefined ? [] : [closePalette, found.run, props.hideToast]
    }
    return {
      closePalette,
      runNamed,
      onOpen: Effect.gen(function* () {
        yield* Handle.focus(props.button)
        yield* UiState.update(props.returnTo, (previous) => previous ?? focusedElement())
        yield* UiState.set(props.open, true)
      }),
      onWindowKey: (event: KeyboardEvent) =>
        event.ctrlKey && event.key.toLowerCase() === "k"
          ? [
              Events.cancel(event),
              UiState.update(props.returnTo, (previous) => previous ?? focusedElement()),
              UiState.set(props.open, true),
            ]
          : [],
    }
  }),
  withEffect((props) => Events.onDocument("keydown", props.onWindowKey)),
)((props) => (
  <main class="workspace">
    <h1>Workspace</h1>
    <ul aria-label="Files">
      <For each={props.files} by={(name) => name}>
        {(file) => <li>{Reactive.map(file, (name) => name)}</li>}
      </For>
    </ul>
    <p>{props.theme}</p>
    <p>{props.account}</p>
    <button type="button" ref={props.button} onClick={props.onOpen}>
      Command palette
    </button>
    <Show when={props.open}>
      <Palette onClose={props.closePalette} onRun={props.runNamed} />
    </Show>
    <Show when={props.toastShown}>
      <p role="status" aria-label="Notification">
        {props.toast}
      </p>
    </Show>
  </main>
))
