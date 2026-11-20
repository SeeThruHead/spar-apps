import { Effect, Schema, pipe } from "effect"
import { Events, Props, Reactive, UiState, View } from "spar"
import { Palette } from "./Palette.ts"
import { FileRowView, ToastView, WorkspaceView } from "./WorkspaceView.tsx"
import { WorkspaceStore } from "./WorkspaceStore.ts"

const FileRow = View.taking(
  { name: Props.Reactive(Schema.String) },
  (outer) => Effect.succeed({ name: outer.name }),
)(FileRowView)

const Toast = View.taking(
  { text: Props.Reactive(Schema.String) },
  (outer) => Effect.succeed({ text: outer.text }),
)(ToastView)

export const Workspace = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* WorkspaceStore
    const open = yield* UiState.make("open", Schema.Boolean, false)
    const close = UiState.set(open, false)

    yield* Events.onDocument("keydown", (event) =>
      event.ctrlKey && event.key.toLowerCase() === "k"
        ? [Events.cancel(event), UiState.set(open, true)]
        : Effect.void,
    )

    return {
      files: yield* pipe(
        store.select.files,
        Reactive.mapBy(
          (name: string) => name,
          FileRow,
          (item) => ({ name: item }),
        ),
      ),
      theme: Reactive.map(store.select.theme, (theme) => `Theme: ${theme}`),
      account: Reactive.map(store.select.signedIn, (on) =>
        on ? "Signed in as Ada Lovelace" : "Signed out",
      ),
      onOpen: UiState.set(open, true),
      palette: yield* pipe(open, Reactive.when(Palette, { close })),
      toast: yield* pipe(
        Reactive.map(store.select.toast, (text) => text !== null),
        Reactive.when(Toast, {
          text: Reactive.map(store.select.toast, (text) => text ?? ""),
        }),
      ),
    }
  }),
)(WorkspaceView)
