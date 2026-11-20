import { Duration, Effect, Schema } from "effect"
import { Store } from "spar"

export const commandNames = ["New file", "Open settings", "Toggle theme", "Sign out"] as const

export const CommandName = Schema.Literals(commandNames)

export type CommandName = typeof CommandName.Type

const State = Schema.Struct({
  files: Schema.Array(Schema.String),
  theme: Schema.Literals(["Light", "Dark"]),
  signedIn: Schema.Boolean,
  untitled: Schema.Finite,
  toast: Schema.NullOr(Schema.String),
  paletteOpen: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = {
  files: ["README.md", "notes.txt"],
  theme: "Light",
  signedIn: true,
  untitled: 0,
  toast: null,
  paletteOpen: false,
}

const newFile = (state: State): State => ({
  ...state,
  files: [...state.files, `Untitled ${state.untitled + 1}`],
  untitled: state.untitled + 1,
  toast: `Created Untitled ${state.untitled + 1}`,
  paletteOpen: false,
})

const openSettings = (state: State): State => ({
  ...state,
  toast: "Settings opened",
  paletteOpen: false,
})

const toggleTheme = (state: State): State => ({
  ...state,
  theme: state.theme === "Light" ? "Dark" : "Light",
  toast: state.theme === "Light" ? "Switched to dark theme" : "Switched to light theme",
  paletteOpen: false,
})

const signOut = (state: State): State => ({
  ...state,
  signedIn: false,
  toast: "You have been signed out",
  paletteOpen: false,
})

const effects: Record<CommandName, (state: State) => State> = {
  "New file": newFile,
  "Open settings": openSettings,
  "Toggle theme": toggleTheme,
  "Sign out": signOut,
}

export class AppStore extends Store.Tag<AppStore>()("palette/App", {
  state: State,
  initialState,
  actions: {
    paletteOpened: Store.action(
      Schema.Void,
      (state: State): State => (state.paletteOpen ? state : { ...state, paletteOpen: true }),
    ),
    paletteClosed: Store.action(
      Schema.Void,
      (state: State): State => (state.paletteOpen ? { ...state, paletteOpen: false } : state),
    ),
    commandRun: Store.action(CommandName, (state: State, name: CommandName): State =>
      effects[name](state),
    ),
    toastCleared: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, toast: null }),
    ),
  },
  selectors: {
    files: Store.selector(Schema.Array(Schema.String), (state: State) => state.files),
    themeText: Store.selector(Schema.String, (state: State) => `Theme: ${state.theme}`),
    accountText: Store.selector(Schema.String, (state: State) =>
      state.signedIn ? "Signed in as Ada Lovelace" : "Signed out",
    ),
    paletteOpen: Store.selector(Schema.Boolean, (state: State) => state.paletteOpen),
    hasToast: Store.selector(Schema.Boolean, (state: State) => state.toast !== null),
    toastText: Store.selector(Schema.String, (state: State) => state.toast ?? ""),
  },
}) {}

export const clearToast = Store.afterLatest(
  AppStore.actions.commandRun,
  (_payload, _state: State, send) =>
    Effect.andThen(
      Effect.sleep(Duration.seconds(3)),
      send(AppStore.actions.toastCleared, undefined),
    ),
)

export const filterCommands = (text: string): ReadonlyArray<CommandName> =>
  commandNames.filter((name) => name.toLowerCase().includes(text.trim().toLowerCase()))
