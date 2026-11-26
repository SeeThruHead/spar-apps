import { Effect, Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({
  files: Schema.Array(Schema.String),
  untitled: Schema.Int,
  theme: Schema.String,
  signedIn: Schema.Boolean,
  toast: Schema.String,
})

type State = typeof State.Type

const initialState: State = {
  files: ["README.md", "notes.txt"],
  untitled: 0,
  theme: "Light",
  signedIn: true,
  toast: "",
}

const fileCreated = Store.action(Schema.Void, (state: State): State => {
  const untitled = state.untitled + 1
  return {
    ...state,
    files: [...state.files, `Untitled ${untitled}`],
    untitled,
    toast: `Created Untitled ${untitled}`,
  }
})

const settingsOpened = Store.action(Schema.Void, (state: State): State => ({
  ...state,
  toast: "Settings opened",
}))

const themeToggled = Store.action(Schema.Void, (state: State): State => {
  const theme = state.theme === "Light" ? "Dark" : "Light"
  return { ...state, theme, toast: `Switched to ${theme.toLowerCase()} theme` }
})

const signedOut = Store.action(Schema.Void, (state: State): State => ({
  ...state,
  signedIn: false,
  toast: "You have been signed out",
}))

export class WorkspaceStore extends Store.Tag<WorkspaceStore>()("command-palette/Workspace", {
  state: State,
  initialState,
  actions: {
    fileCreated,
    settingsOpened,
    themeToggled,
    signedOut,
  },
  selectors: {
    files: Store.selector(Schema.Array(Schema.String), (state: State) => state.files),
    theme: Store.selector(Schema.String, (state: State) => state.theme),
    signedIn: Store.selector(Schema.Boolean, (state: State) => state.signedIn),
    toast: Store.selector(Schema.String, (state: State) => state.toast),
  },
  tasks: {
    toastExpires: Store.task(Schema.Void, {
      result: Schema.Void,
      run: (_: void) => Effect.sleep("3000 millis"),
      finish: (state: State): State => ({ ...state, toast: "" }),
      mode: "switch",
    }),
  },
}) {}
