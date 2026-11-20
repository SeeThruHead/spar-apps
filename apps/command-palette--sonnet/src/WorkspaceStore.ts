import { Duration, Effect, Schema } from "effect"
import { Store } from "spar"

export const commandNames: ReadonlyArray<string> = [
  "New file",
  "Open settings",
  "Toggle theme",
  "Sign out",
]

const State = Schema.Struct({
  files: Schema.Array(Schema.String),
  theme: Schema.Literals(["Light", "Dark"]),
  signedIn: Schema.Boolean,
  made: Schema.Finite,
  open: Schema.Boolean,
  filter: Schema.String,
  active: Schema.Finite,
  toast: Schema.String,
})

type State = typeof State.Type

export const Match = Schema.Struct({ name: Schema.String, active: Schema.Boolean })

export type Match = typeof Match.Type

const initialState: State = {
  files: ["README.md", "notes.txt"],
  theme: "Light",
  signedIn: true,
  made: 0,
  open: false,
  filter: "",
  active: 0,
  toast: "",
}

const shown = (state: State): ReadonlyArray<string> =>
  commandNames.filter((name) => name.toLowerCase().includes(state.filter.trim().toLowerCase()))

const matches = (state: State): ReadonlyArray<Match> =>
  shown(state).map((name, index) => ({ name, active: index === state.active }))

const activeName = (state: State): string => shown(state)[state.active] ?? ""

const run = (state: State, name: string): State => {
  const closed: State = { ...state, open: false }
  const made = state.made + 1
  const theme: State["theme"] = state.theme === "Light" ? "Dark" : "Light"

  if (name === "New file") {
    return {
      ...closed,
      made,
      files: [...state.files, `Untitled ${made}`],
      toast: `Created Untitled ${made}`,
    }
  }
  if (name === "Open settings") return { ...closed, toast: "Settings opened" }
  if (name === "Toggle theme") {
    return { ...closed, theme, toast: `Switched to ${theme.toLowerCase()} theme` }
  }
  if (name === "Sign out") return { ...closed, signedIn: false, toast: "You have been signed out" }

  return state
}

const whenClosed = (state: State): string | null => (state.open ? null : "The palette is closed")

export class WorkspaceStore extends Store.Tag<WorkspaceStore>()("palette/Workspace", {
  state: State,
  initialState,
  actions: {
    opened: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, open: true, filter: "", active: 0 }),
      (state: State) => (state.open ? "The palette is already open" : null),
    ),
    closed: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, open: false }),
      whenClosed,
    ),
    filtered: Store.action(
      Schema.String,
      (state: State, text: string): State => ({ ...state, filter: text, active: 0 }),
      whenClosed,
    ),
    moved: Store.action(
      Schema.Finite,
      (state: State, by: number): State => {
        const count = shown(state).length

        return count === 0
          ? { ...state, active: 0 }
          : { ...state, active: (state.active + by + count) % count }
      },
      whenClosed,
    ),
    ran: Store.action(
      Schema.String,
      (state: State, name: string): State => run(state, name),
      (state: State, name: string) => {
        if (!state.open) return "The palette is closed"

        return commandNames.includes(name) ? null : "There is no such command"
      },
    ),
    toastExpired: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, toast: "" }),
    ),
  },
  selectors: {
    files: Store.selector(Schema.Array(Schema.String), (state: State) => state.files),
    theme: Store.selector(Schema.String, (state: State) => `Theme: ${state.theme}`),
    account: Store.selector(Schema.String, (state: State) =>
      state.signedIn ? "Signed in as Ada Lovelace" : "Signed out",
    ),
    open: Store.selector(Schema.Boolean, (state: State) => state.open),
    filter: Store.selector(Schema.String, (state: State) => state.filter),
    matches: Store.selector(Schema.Array(Match), matches),
    empty: Store.selector(Schema.String, (state: State) =>
      shown(state).length === 0 ? "No matching commands" : "",
    ),
    activeName: Store.selector(Schema.String, activeName),
    toast: Store.selector(Schema.String, (state: State) => state.toast),
    hasToast: Store.selector(Schema.Boolean, (state: State) => state.toast !== ""),
  },
}) {}

export const toastTimer = Store.afterLatest(
  WorkspaceStore.actions.ran,
  (_payload, _state: State, send) =>
    Effect.andThen(
      Effect.sleep(Duration.millis(3000)),
      send(WorkspaceStore.actions.toastExpired, undefined),
    ),
)
