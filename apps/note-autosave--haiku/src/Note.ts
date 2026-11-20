import { Effect, Schema } from "effect"
import { Reactive, Store, View } from "spar"
import { Saved } from "./api.ts"
import { NoteView } from "./NoteView.tsx"
import { NoteServer } from "./server/NoteServer.ts"

const State = Schema.Struct({
  text: Schema.String,
  lastSent: Schema.String,
  phase: Schema.Literals(["idle", "saving"]),
  saved: Saved,
})

type State = typeof State.Type

const initialState: State = {
  text: "",
  lastSent: "",
  phase: "idle",
  saved: { text: "", version: 0 },
}

const saveStateOf = (state: State): string =>
  state.phase === "saving"
    ? "Saving"
    : state.text !== state.lastSent
      ? "Unsaved changes"
      : state.saved.version === 0
        ? "Nothing to save"
        : `Saved, version ${state.saved.version}`

export class NoteStore extends Store.Tag<NoteStore>()("note/NoteStore", {
  state: State,
  initialState,
  actions: {
    edited: Store.action(
      Schema.String,
      (state: State, text: string): State => ({ ...state, text }),
    ),
    sendStarted: Store.action(
      Schema.String,
      (state: State, text: string): State => ({ ...state, lastSent: text, phase: "saving" }),
    ),
    saved: Store.action(
      Saved,
      (state: State, saved: Saved): State => ({ ...state, saved, phase: "idle" }),
    ),
  },
  selectors: {
    text: Store.selector(Schema.String, (state: State) => state.text),
    saveState: Store.selector(Schema.String, saveStateOf),
    savedText: Store.selector(Schema.String, (state: State) => state.saved.text),
    savedVersion: Store.selector(Schema.Int, (state: State) => state.saved.version),
  },
}) {}

const debounced = Store.afterLatest(NoteStore.actions.edited, (text, _state: State, send) =>
  Effect.andThen(
    Effect.sleep("400 millis"),
    send(NoteStore.actions.sendStarted, text),
  ),
)

const sent = Store.afterLatest(
  NoteStore.actions.sendStarted,
  Effect.fnUntraced(function* (text: string, _state: State, send) {
    const server = yield* NoteServer

    const saved = yield* server.save(text)

    yield* send(NoteStore.actions.saved, saved)
  }),
)

const NotePanel = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* NoteStore

    return {
      text: store.select.text,
      saveState: store.select.saveState,
      savedText: store.select.savedText,
      savedVersion: Reactive.map(store.select.savedVersion, String),
      onEdit: store.commands.edited,
    }
  }),
)(NoteView)

export const Note = NoteStore.with(NotePanel, [debounced, sent])
