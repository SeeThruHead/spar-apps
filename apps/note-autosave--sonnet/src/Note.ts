import { Effect } from "effect"
import { View } from "spar"
import { NoteStore } from "./NoteStore.ts"
import { NoteView } from "./NoteView.tsx"

export const Note = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* NoteStore

    return {
      text: store.select.text,
      status: store.select.status,
      serverText: store.select.serverText,
      serverVersion: store.select.serverVersion,
      onInput: store.commands.edited,
    }
  }),
)(NoteView)
