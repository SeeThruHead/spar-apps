import { Effect } from "effect"
import { View } from "spar"
import { NoteStore, quietAfterEdit, saveAfterQuiet } from "./NoteStore.ts"
import { NoteView } from "./NoteView.tsx"

const NotePanel = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* NoteStore

    return {
      text: store.select.text,
      status: store.select.status,
      serverText: store.select.serverText,
      serverVersion: store.select.serverVersion,
      onText: store.commands.edited,
    }
  }),
)(NoteView)

export const Note = NoteStore.with(NotePanel, [quietAfterEdit, saveAfterQuiet])
