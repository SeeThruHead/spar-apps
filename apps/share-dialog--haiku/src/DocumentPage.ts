import { Effect, Schema, pipe } from "effect"
import { Reactive, UiState, View } from "spar"
import { DocumentView } from "./DocumentView.tsx"
import { SharePanel } from "./SharePanel.ts"
import { ShareStore } from "./ShareStore.ts"

export const DocumentPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ShareStore
    const starred = yield* UiState.make("starred", Schema.Boolean, false)

    return {
      pressed: Reactive.map(starred, (on): string => (on ? "true" : "false")),
      onStar: UiState.update(starred, (on) => !on),
      access: store.select.access,
      onShare: store.commands.shareOpened(),
      panel: yield* pipe(store.select.panelOpen, Reactive.when(SharePanel, {})),
    }
  }),
)(DocumentView)
