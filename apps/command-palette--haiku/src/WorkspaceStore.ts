import { Duration, Effect, Schema } from "effect"
import { Store } from "spar"

export const CommandId = Schema.Literals(["newFile", "openSettings", "toggleTheme", "signOut"])
export type CommandId = typeof CommandId.Type

type Command = { readonly id: CommandId; readonly name: string }

export const commands: ReadonlyArray<Command> = [
  { id: "newFile", name: "New file" },
  { id: "openSettings", name: "Open settings" },
  { id: "toggleTheme", name: "Toggle theme" },
  { id: "signOut", name: "Sign out" },
]

export const matching = (filter: string): ReadonlyArray<Command> => {
  const wanted = filter.trim().toLowerCase()
  return commands.filter((command) => command.name.toLowerCase().includes(wanted))
}

const State = Schema.Struct({
  files: Schema.Array(Schema.String),
  nextUntitled: Schema.Finite,
  theme: Schema.Literals(["Light", "Dark"]),
  signedIn: Schema.Boolean,
  toast: Schema.NullOr(Schema.String),
  paletteOpen: Schema.Boolean,
  filter: Schema.String,
  active: Schema.Finite,
})

type State = typeof State.Type

const initialState: State = {
  files: ["README.md", "notes.txt"],
  nextUntitled: 1,
  theme: "Light",
  signedIn: true,
  toast: null,
  paletteOpen: false,
  filter: "",
  active: 0,
}

const run = (state: State, id: CommandId): State => {
  switch (id) {
    case "newFile":
      return {
        ...state,
        files: [...state.files, `Untitled ${state.nextUntitled}`],
        nextUntitled: state.nextUntitled + 1,
        paletteOpen: false,
        toast: `Created Untitled ${state.nextUntitled}`,
      }
    case "openSettings":
      return { ...state, paletteOpen: false, toast: "Settings opened" }
    case "toggleTheme": {
      const theme = state.theme === "Light" ? "Dark" : "Light"
      return {
        ...state,
        theme,
        paletteOpen: false,
        toast: `Switched to ${theme === "Dark" ? "dark" : "light"} theme`,
      }
    }
    case "signOut":
      return {
        ...state,
        signedIn: false,
        paletteOpen: false,
        toast: "You have been signed out",
      }
  }
}

const moved = (state: State, step: number): State => {
  const count = matching(state.filter).length
  return count === 0 ? state : { ...state, active: (((state.active + step) % count) + count) % count }
}

export class WorkspaceStore extends Store.Tag<WorkspaceStore>()("workspace/Workspace", {
  state: State,
  initialState,
  actions: {
    opened: Store.action(
      Schema.Void,
      (state: State): State =>
        state.paletteOpen ? state : { ...state, paletteOpen: true, filter: "", active: 0 },
    ),
    closed: Store.action(Schema.Void, (state: State): State => ({ ...state, paletteOpen: false })),
    filterTyped: Store.action(
      Schema.String,
      (state: State, filter: string): State => ({ ...state, filter, active: 0 }),
    ),
    movedDown: Store.action(Schema.Void, (state: State): State => moved(state, 1)),
    movedUp: Store.action(Schema.Void, (state: State): State => moved(state, -1)),
    runActive: Store.action(
      Schema.Void,
      (state: State): State => state,
      (state: State): string | null =>
        matching(state.filter).length === 0 ? "No command matches" : null,
    ),
    commandRan: Store.action(CommandId, run),
    toastDismissed: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, toast: null }),
    ),
  },
  selectors: {
    files: Store.selector(Schema.Array(Schema.String), (state: State) => state.files),
    themeLine: Store.selector(Schema.String, (state: State) => `Theme: ${state.theme}`),
    accountLine: Store.selector(Schema.String, (state: State) =>
      state.signedIn ? "Signed in as Ada Lovelace" : "Signed out",
    ),
    paletteOpen: Store.selector(Schema.Boolean, (state: State) => state.paletteOpen),
    toastShown: Store.selector(Schema.Boolean, (state: State) => state.toast !== null),
    toastText: Store.selector(Schema.String, (state: State) => state.toast ?? ""),
    shownIds: Store.selector(Schema.Array(CommandId), (state: State) =>
      matching(state.filter).map((command) => command.id),
    ),
    activeId: Store.selector(Schema.NullOr(CommandId), (state: State) =>
      matching(state.filter).at(state.active)?.id ?? null,
    ),
    empty: Store.selector(Schema.Boolean, (state: State) => matching(state.filter).length === 0),
  },
}) {}

export const reactions = [
  Store.after(WorkspaceStore.actions.runActive, (_payload, state: State, send) => {
    const chosen = matching(state.filter).at(state.active)
    return chosen === undefined ? Effect.void : send(WorkspaceStore.actions.commandRan, chosen.id)
  }),
  Store.afterLatest(WorkspaceStore.actions.commandRan, (_payload, _state: State, send) =>
    Effect.andThen(
      Effect.sleep(Duration.seconds(3)),
      send(WorkspaceStore.actions.toastDismissed, undefined),
    ),
  ),
]
