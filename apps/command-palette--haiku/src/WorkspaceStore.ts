import { Effect, Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({
  files: Schema.Array(Schema.String),
  dark: Schema.Boolean,
  signedIn: Schema.Boolean,
  untitled: Schema.Int,
  toast: Schema.String,
})

type State = typeof State.Type

const initialState: State = {
  files: ["README.md", "notes.txt"],
  dark: false,
  signedIn: true,
  untitled: 0,
  toast: "",
}

export class WorkspaceStore extends Store.Tag<WorkspaceStore>()("workspace/Workspace", {
  state: State,
  initialState,
  actions: {
    newFile: Store.action(Schema.Void, (state: State): State => {
      const number = state.untitled + 1
      return {
        ...state,
        files: [...state.files, `Untitled ${number}`],
        untitled: number,
        toast: `Created Untitled ${number}`,
      }
    }),
    openSettings: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      toast: "Settings opened",
    })),
    toggleTheme: Store.action(Schema.Void, (state: State): State => {
      const dark = !state.dark
      return {
        ...state,
        dark,
        toast: dark ? "Switched to dark theme" : "Switched to light theme",
      }
    }),
    signOut: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      signedIn: false,
      toast: "You have been signed out",
    })),
  },
  selectors: {
    files: Store.selector(Schema.Array(Schema.String), (state: State) => state.files),
    theme: Store.selector(Schema.String, (state: State) =>
      state.dark ? "Theme: Dark" : "Theme: Light",
    ),
    account: Store.selector(Schema.String, (state: State) =>
      state.signedIn ? "Signed in as Ada Lovelace" : "Signed out",
    ),
    toast: Store.selector(Schema.String, (state: State) => state.toast),
    toastShown: Store.selector(Schema.Boolean, (state: State) => state.toast !== ""),
  },
  tasks: {
    hideToast: Store.task(Schema.Void, {
      result: Schema.Void,
      run: (_: void) => Effect.sleep("3000 millis"),
      finish: (state: State): State => ({ ...state, toast: "" }),
      mode: "switch",
      refuses: [],
    }),
  },
}) {}
