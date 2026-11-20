import { Duration, Effect, Schema } from "effect"
import { Events, Handle, Reactive, Show, compose, withProps } from "spar"
import { WorkspaceStore } from "./WorkspaceStore.ts"

const withOption = Effect.fnUntraced(function* (props: { readonly name: string }) {
  const store = yield* WorkspaceStore

  return {
    shown: Reactive.map(store.select.shown, (names) => names.includes(props.name)),
    active: Reactive.map(store.select.activeName, (name) => name === props.name),
    onRun: store.commands.commandRun(props.name),
  }
})

const CommandOption = compose(
  withProps({ name: Schema.String }),
  withOption,
)((props) => (
  <Show when={props.shown}>
    <li role="option" aria-selected={props.active} onClick={props.onRun}>
      {props.name}
    </li>
  </Show>
))

const withPalette = Effect.fnUntraced(function* () {
  const store = yield* WorkspaceStore
  const filter = yield* Handle.make
  const opener = document.activeElement

  yield* Effect.addFinalizer(() =>
    Effect.sync(() => (opener instanceof HTMLElement ? opener.focus() : undefined)),
  )
  yield* Effect.forkScoped(Effect.andThen(Effect.sleep(Duration.millis(1)), Handle.focus(filter)))

  const runActive = Effect.flatMap(store.select.activeName.get, (name) =>
    store.commands.commandRun(name),
  )

  return {
    filter,
    none: store.select.none,
    onFilter: (text: string) => store.commands.filterChanged(text),
    onKey: (event: KeyboardEvent) =>
      event.key === "ArrowDown"
        ? [Events.cancel(event), store.commands.moved(1)]
        : event.key === "ArrowUp"
          ? [Events.cancel(event), store.commands.moved(-1)]
          : event.key === "Enter"
            ? [Events.cancel(event), runActive]
            : event.key === "Escape"
              ? [Events.cancel(event), store.commands.closed()]
              : [],
  }
})

export const Palette = compose(withPalette)((props) => (
  <div class="backdrop">
    <div
      class="palette"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onKeydown={props.onKey}
    >
      <input
        type="text"
        aria-label="Filter commands"
        ref={props.filter}
        onInput={(event) => props.onFilter(event.currentTarget.value)}
      />
      <ul role="listbox" aria-label="Commands">
        <CommandOption name="New file" />
        <CommandOption name="Open settings" />
        <CommandOption name="Toggle theme" />
        <CommandOption name="Sign out" />
      </ul>
      <Show when={props.none}>
        <p>No matching commands</p>
      </Show>
    </div>
  </div>
))
