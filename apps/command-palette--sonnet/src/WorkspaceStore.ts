import { Duration, Effect, Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({
  files: Schema.Array(Schema.String),
  theme: Schema.Literals(["Light", "Dark"]),
  signedIn: Schema.Boolean,
  created: Schema.Int,
  toast: Schema.String,
  open: Schema.Boolean,
  filter: Schema.String,
  active: Schema.Int,
})

type State = typeof State.Type

const initialState: State = {
  files: ["README.md", "notes.txt"],
  theme: "Light",
  signedIn: true,
  created: 0,
  toast: "",
  open: false,
  filter: "",
  active: 0,
}

const commands: ReadonlyArray<string> = ["New file", "Open settings", "Toggle theme", "Sign out"]

const shownOf = (state: State): ReadonlyArray<string> => {
  const needle = state.filter.trim().toLowerCase()

  return commands.filter((name) => name.toLowerCase().includes(needle))
}

const runners: Record<string, (state: State) => State> = {
  "New file": (state) => ({
    ...state,
    files: [...state.files, `Untitled ${state.created + 1}`],
    created: state.created + 1,
    toast: `Created Untitled ${state.created + 1}`,
  }),
  "Open settings": (state) => ({ ...state, toast: "Settings opened" }),
  "Toggle theme": (state) =>
    state.theme === "Light"
      ? { ...state, theme: "Dark", toast: "Switched to dark theme" }
      : { ...state, theme: "Light", toast: "Switched to light theme" },
  "Sign out": (state) => ({ ...state, signedIn: false, toast: "You have been signed out" }),
}

const applied = (state: State, name: string): State =>
  (runners[name] ?? ((same: State) => same))({ ...state, open: false })

export class WorkspaceStore extends Store.Tag<WorkspaceStore>()("palette/Workspace", {
  state: State,
  initialState,
  actions: {
    opened: Store.action(Schema.Void, (state: State): State =>
      state.open ? state : { ...state, open: true, filter: "", active: 0 },
    ),
    closed: Store.action(Schema.Void, (state: State): State => ({ ...state, open: false })),
    filterChanged: Store.action(Schema.String, (state: State, filter: string): State => ({
      ...state,
      filter,
      active: 0,
    })),
    moved: Store.action(Schema.Int, (state: State, delta: number): State => {
      const count = shownOf(state).length

      return count === 0 ? state : { ...state, active: (state.active + delta + count) % count }
    }),
    commandRun: Store.action(
      Schema.String,
      (state: State, name: string): State => applied(state, name),
      (_state, name) => (commands.includes(name) ? null : "There is no such command"),
    ),
    toastCleared: Store.action(Schema.Void, (state: State): State => ({ ...state, toast: "" })),
  },
  selectors: {
    files: Store.selector(Schema.Array(Schema.String), (state: State) => state.files),
    themeText: Store.selector(Schema.String, (state: State) => `Theme: ${state.theme}`),
    accountText: Store.selector(Schema.String, (state: State) =>
      state.signedIn ? "Signed in as Ada Lovelace" : "Signed out",
    ),
    open: Store.selector(Schema.Boolean, (state: State) => state.open),
    toast: Store.selector(Schema.String, (state: State) => state.toast),
    hasToast: Store.selector(Schema.Boolean, (state: State) => state.toast !== ""),
    shown: Store.selector(Schema.Array(Schema.String), (state: State) => shownOf(state)),
    activeName: Store.selector(Schema.String, (state: State) => shownOf(state)[state.active] ?? ""),
    none: Store.selector(Schema.Boolean, (state: State) => shownOf(state).length === 0),
  },
}) {}

export const toastExpires = Store.afterLatest(
  WorkspaceStore.actions.commandRun,
  (_payload, _state: State, send) =>
    Effect.andThen(
      Effect.sleep(Duration.seconds(3)),
      send(WorkspaceStore.actions.toastCleared, undefined),
    ),
)
