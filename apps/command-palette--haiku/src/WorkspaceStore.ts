import { Effect, Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({
  files: Schema.Array(Schema.String),
  created: Schema.Int,
  theme: Schema.String,
  signedIn: Schema.Boolean,
  toast: Schema.String,
})

type State = typeof State.Type

const initialState: State = {
  files: ["README.md", "notes.txt"],
  created: 0,
  theme: "Light",
  signedIn: true,
  toast: "",
}

const ran = (state: State, id: string): State => {
  switch (id) {
    case "new-file": {
      const created = state.created + 1
      return {
        ...state,
        created,
        files: [...state.files, `Untitled ${created}`],
        toast: `Created Untitled ${created}`,
      }
    }
    case "open-settings":
      return { ...state, toast: "Settings opened" }
    case "toggle-theme": {
      const theme = state.theme === "Light" ? "Dark" : "Light"
      return { ...state, theme, toast: `Switched to ${theme.toLowerCase()} theme` }
    }
    case "sign-out":
      return { ...state, signedIn: false, toast: "You have been signed out" }
    default:
      return state
  }
}

export class WorkspaceStore extends Store.Tag<WorkspaceStore>()("command-palette/Workspace", {
  state: State,
  initialState,
  actions: {
    ran: Store.action(Schema.String, (state: State, id: string): State => ran(state, id)),
  },
  selectors: {
    files: Store.selector(Schema.Array(Schema.String), (state: State) => state.files),
    theme: Store.selector(Schema.String, (state: State) => `Theme: ${state.theme}`),
    account: Store.selector(Schema.String, (state: State) =>
      state.signedIn ? "Signed in as Ada Lovelace" : "Signed out",
    ),
    hasToast: Store.selector(Schema.Boolean, (state: State) => state.toast !== ""),
    toastText: Store.selector(Schema.String, (state: State) => state.toast),
  },
  tasks: {
    hide: Store.task(Schema.Void, {
      result: Schema.Void,
      run: () => Effect.sleep("3 seconds"),
      finish: (state: State): State => ({ ...state, toast: "" }),
      mode: "switch",
      refuses: [],
    }),
  },
}) {}
