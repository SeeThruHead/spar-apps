import { Effect, pipe } from "effect"
import { Events, Reactive, View } from "spar"
import { Dialog } from "@spar/ui"
import { Palette } from "./Palette.ts"
import { WorkspaceStore } from "./WorkspaceStore.ts"
import { FileRowView, NoticeView, WorkspaceView } from "./WorkspaceViews.tsx"

const Notice = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* WorkspaceStore

    return { text: store.select.toast }
  }),
)(NoticeView)

export const Workspace = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* WorkspaceStore

    yield* Events.onDocument("keydown", (event) =>
      event.ctrlKey && event.key.toLowerCase() === "k"
        ? [Events.cancel(event), store.commands.opened()]
        : [],
    )

    const files = yield* pipe(
      store.select.files,
      Reactive.mapBy(
        (file: string) => file,
        FileRowView,
        (_file, name) => ({ name }),
      ),
    )
    const palette = yield* pipe(
      store.select.open,
      Reactive.when(Dialog({ id: "palette", title: "Command palette" }, View.child(Palette, {})), {
        onClose: store.commands.closed(),
      }),
    )
    const notice = yield* pipe(store.select.hasToast, Reactive.when(Notice, {}))

    return {
      files,
      theme: store.select.theme,
      account: store.select.account,
      onOpen: store.commands.opened(),
      palette,
      notice,
    }
  }),
)(WorkspaceView)
