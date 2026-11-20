import { Effect, Stream, pipe } from "effect"
import { Events, For, Handle, Reactive, Show, compose, withEffect, withStore } from "spar"
import { CommandPalette } from "./Palette.tsx"
import { WorkspaceStore } from "./WorkspaceStore.ts"

const withTrigger = () => Effect.map(Handle.make, (trigger) => ({ trigger }))

const withPalette = (props: { readonly paletteOpen: Reactive.Reactive<boolean> }) =>
  Effect.map(pipe(props.paletteOpen, Reactive.when(CommandPalette, {})), (palette) => ({ palette }))

export const Workspace = compose(
  withStore(WorkspaceStore, (store) => ({
    files: store.select.files,
    theme: store.select.themeLine,
    account: store.select.accountLine,
    paletteOpen: store.select.paletteOpen,
    toastShown: store.select.toastShown,
    toastText: store.select.toastText,
    open: store.commands.opened(),
  })),
  withTrigger,
  withEffect((props) =>
    Events.onDocument("keydown", (event) =>
      event.ctrlKey && event.key.toLowerCase() === "k" ? [Events.cancel(event), props.open] : [],
    ),
  ),
  withEffect((props) =>
    props.paletteOpen.changes.pipe(
      Stream.drop(1),
      Stream.runForEach((open) => (open ? Effect.void : Handle.focus(props.trigger))),
    ),
  ),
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
    <button type="button" ref={props.trigger} onClick={props.open}>
      Command palette
    </button>
    {props.palette}
    <Show when={props.toastShown}>
      <div role="status" aria-label="Notification">
        {props.toastText}
      </div>
    </Show>
  </main>
))
