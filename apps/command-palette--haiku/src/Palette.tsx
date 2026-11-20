import { Effect } from "effect"
import { Events, Handle, Reactive, Show, compose, withEffect, withStore } from "spar"
import { type CommandId, WorkspaceStore } from "./WorkspaceStore.ts"

const withInput = () => Effect.map(Handle.make, (input) => ({ input }))

export const CommandPalette = compose(
  withStore(WorkspaceStore, (store) => {
    const row = (id: CommandId) => ({
      shown: Reactive.map(store.select.shownIds, (ids) => ids.includes(id)),
      selected: Reactive.map(store.select.activeId, (active) => (active === id ? "true" : "false")),
      run: store.commands.commandRan(id),
    })
    return {
      newFile: row("newFile"),
      openSettings: row("openSettings"),
      toggleTheme: row("toggleTheme"),
      signOut: row("signOut"),
      empty: store.select.empty,
      closed: store.commands.closed(),
      runActive: store.commands.runActive(),
      down: store.commands.movedDown(),
      up: store.commands.movedUp(),
      typed: (text: string) => store.commands.filterTyped(text),
    }
  }),
  withInput,
  withEffect((props) => Handle.focus(props.input)),
)((props) => (
  <div
    role="dialog"
    aria-modal="true"
    aria-label="Command palette"
    class="palette"
    onKeydown={(event) =>
      event.key === "Escape"
        ? props.closed
        : event.key === "Enter"
          ? props.runActive
          : event.key === "ArrowDown"
            ? [Events.cancel(event), props.down]
            : event.key === "ArrowUp"
              ? [Events.cancel(event), props.up]
              : []
    }
  >
    <input
      type="text"
      role="textbox"
      aria-label="Filter commands"
      ref={props.input}
      onInput={(event) => props.typed(event.currentTarget.value)}
    />
    <ul role="listbox" aria-label="Commands">
      <Show when={props.newFile.shown}>
        <li role="option" aria-selected={props.newFile.selected} onClick={props.newFile.run}>
          New file
        </li>
      </Show>
      <Show when={props.openSettings.shown}>
        <li role="option" aria-selected={props.openSettings.selected} onClick={props.openSettings.run}>
          Open settings
        </li>
      </Show>
      <Show when={props.toggleTheme.shown}>
        <li role="option" aria-selected={props.toggleTheme.selected} onClick={props.toggleTheme.run}>
          Toggle theme
        </li>
      </Show>
      <Show when={props.signOut.shown}>
        <li role="option" aria-selected={props.signOut.selected} onClick={props.signOut.run}>
          Sign out
        </li>
      </Show>
    </ul>
    <Show when={props.empty}>
      <p>No matching commands</p>
    </Show>
  </div>
))
