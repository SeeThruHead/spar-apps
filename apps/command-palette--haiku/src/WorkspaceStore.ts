import { Duration, Effect, Schema } from "effect"
import { Store } from "spar"

export const CommandName = Schema.Literals(["New file", "Open settings", "Toggle theme", "Sign out"])

export type CommandName = typeof CommandName.Type

export const commandNames: ReadonlyArray<CommandName> = [
  "New file",
  "Open settings",
  "Toggle theme",
  "Sign out",
]

const Theme = Schema.Literals(["Light", "Dark"])

const State = Schema.Struct({
  files: Schema.Array(Schema.String),
  untitled: Schema.Finite,
  theme: Theme,
  signedIn: Schema.Boolean,
  toast: Schema.NullOr(Schema.String),
})

type State = typeof State.Type

const initialState: State = {
  files: ["README.md", "notes.txt"],
  untitled: 0,
  theme: "Light",
  signedIn: true,
  toast: null,
}

type Command = {
  readonly apply: (state: State) => State
  readonly toast: (state: State) => string
}

const newFile = (state: State): State => {
  const untitled = state.untitled + 1
  return { ...state, untitled, files: [...state.files, `Untitled ${untitled}`] }
}

const toggleTheme = (state: State): State => ({
  ...state,
  theme: state.theme === "Light" ? "Dark" : "Light",
})

const signOut = (state: State): State => ({ ...state, signedIn: false })

const commands: Record<CommandName, Command> = {
  "New file": {
    apply: newFile,
    toast: (state) => `Created Untitled ${state.untitled}`,
  },
  "Open settings": {
    apply: (state) => state,
    toast: () => "Settings opened",
  },
  "Toggle theme": {
    apply: toggleTheme,
    toast: (state) => `Switched to ${state.theme === "Dark" ? "dark" : "light"} theme`,
  },
  "Sign out": {
    apply: signOut,
    toast: () => "You have been signed out",
  },
}

const ranCommand = (state: State, name: CommandName): State => {
  const command = commands[name]
  const next = command.apply(state)
  return { ...next, toast: command.toast(next) }
}

export class WorkspaceStore extends Store.Tag<WorkspaceStore>()("command-palette/Workspace", {
  state: State,
  initialState,
  actions: {
    commandRan: Store.action(CommandName, ranCommand),
    toastHidden: Store.action(Schema.Void, (state: State): State => ({ ...state, toast: null })),
  },
  selectors: {
    files: Store.selector(Schema.Array(Schema.String), (state: State) => state.files),
    theme: Store.selector(Theme, (state: State) => state.theme),
    signedIn: Store.selector(Schema.Boolean, (state: State) => state.signedIn),
    toast: Store.selector(Schema.NullOr(Schema.String), (state: State) => state.toast),
  },
}) {}

export const toastTimer = Store.afterLatest(
  WorkspaceStore.actions.commandRan,
  (_name, _state: State, send) =>
    Effect.andThen(
      Effect.sleep(Duration.seconds(3)),
      send(WorkspaceStore.actions.toastHidden, undefined),
    ),
)
