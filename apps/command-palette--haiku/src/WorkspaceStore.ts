import { Duration, Effect, Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({
  files: Schema.Array(Schema.String),
  untitledCount: Schema.Int,
  theme: Schema.Literals(["Light", "Dark"]),
  signedIn: Schema.Boolean,
  toast: Schema.NullOr(Schema.String),
})

type State = typeof State.Type

const initialState: State = {
  files: ["README.md", "notes.txt"],
  untitledCount: 0,
  theme: "Light",
  signedIn: true,
  toast: null,
}

export class WorkspaceStore extends Store.Tag<WorkspaceStore>()("command-palette/Workspace", {
  state: State,
  initialState,
  actions: {
    fileCreated: Store.action(Schema.Void, (state: State): State => {
      const untitledCount = state.untitledCount + 1

      return {
        ...state,
        files: [...state.files, `Untitled ${untitledCount}`],
        untitledCount,
      }
    }),
    settingsOpened: Store.action(Schema.Void, (state: State): State => state),
    themeToggled: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        theme: state.theme === "Light" ? "Dark" : "Light",
      }),
    ),
    signedOut: Store.action(Schema.Void, (state: State): State => ({ ...state, signedIn: false })),
    toasted: Store.action(
      Schema.String,
      (state: State, text: string): State => ({ ...state, toast: text }),
    ),
    toastExpired: Store.action(Schema.String, (state: State, text: string): State =>
      state.toast === text ? { ...state, toast: null } : state,
    ),
  },
  selectors: {
    files: Store.selector(Schema.Array(Schema.String), (state: State) => state.files),
    theme: Store.selector(Schema.Literals(["Light", "Dark"]), (state: State) => state.theme),
    signedIn: Store.selector(Schema.Boolean, (state: State) => state.signedIn),
    toast: Store.selector(Schema.NullOr(Schema.String), (state: State) => state.toast),
  },
}) {}

const reactions = [
  Store.after(WorkspaceStore.actions.fileCreated, (_payload, state: State, send) =>
    send(WorkspaceStore.actions.toasted, `Created Untitled ${state.untitledCount}`),
  ),
  Store.after(WorkspaceStore.actions.settingsOpened, (_payload, _state: State, send) =>
    send(WorkspaceStore.actions.toasted, "Settings opened"),
  ),
  Store.after(WorkspaceStore.actions.themeToggled, (_payload, state: State, send) =>
    send(
      WorkspaceStore.actions.toasted,
      `Switched to ${state.theme === "Dark" ? "dark" : "light"} theme`,
    ),
  ),
  Store.after(WorkspaceStore.actions.signedOut, (_payload, _state: State, send) =>
    send(WorkspaceStore.actions.toasted, "You have been signed out"),
  ),
  Store.afterLatest(WorkspaceStore.actions.toasted, (text: string, _state: State, send) =>
    Effect.andThen(
      Effect.sleep(Duration.seconds(3)),
      send(WorkspaceStore.actions.toastExpired, text),
    ),
  ),
]

export const WorkspaceStoreLive = WorkspaceStore.layer(reactions)
