import { Effect, Schema, Stream, pipe } from "effect"
import { Store, View } from "spar"
import { NoteView } from "./NoteView.tsx"
import { SavedNote, Server } from "./server/Server.ts"

const State = Schema.Struct({
  text: Schema.String,
  lastSent: Schema.String,
  serverText: Schema.String,
  version: Schema.Int,
  saving: Schema.Boolean,
  everSaved: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = {
  text: "",
  lastSent: "",
  serverText: "",
  version: 0,
  saving: false,
  everSaved: false,
}

const statusOf = (state: State): string =>
  state.saving
    ? "Saving"
    : state.text !== state.lastSent
      ? "Unsaved changes"
      : state.everSaved
        ? `Saved, version ${state.version}`
        : "Nothing to save"

const refusalOf = (state: State): string | null =>
  state.saving
    ? "A save is running"
    : state.text === state.lastSent
      ? "Nothing to save"
      : null

export class NoteStore extends Store.Tag<NoteStore>()("note/Note", {
  state: State,
  initialState,
  actions: {
    edited: Store.action(Schema.String, (state: State, text: string): State => ({
      ...state,
      text,
    })),
    saveRequested: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, saving: true, lastSent: state.text }),
      refusalOf,
    ),
    saved: Store.action(SavedNote, (state: State, saved: SavedNote): State => ({
      ...state,
      text: saved.text,
      lastSent: saved.text,
      serverText: saved.text,
      version: saved.version,
      saving: false,
      everSaved: true,
    })),
  },
  selectors: {
    text: Store.selector(Schema.String, (state: State) => state.text),
    status: Store.selector(Schema.String, statusOf),
    serverText: Store.selector(Schema.String, (state: State) => state.serverText),
    version: Store.selector(Schema.String, (state: State) => String(state.version)),
  },
}) {}

export const saves = Store.after(
  NoteStore.actions.saveRequested,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* Effect.service(Server)
    const saved = yield* server.save(state.text)

    yield* send(NoteStore.actions.saved, saved)
  }),
)

export const Note = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* NoteStore

    yield* Effect.forkScoped(
      Stream.runForEach(
        pipe(store.select.text.changes, Stream.debounce("400 millis")),
        () => store.commands.saveRequested(),
      ),
    )

    return {
      text: store.select.text,
      status: store.select.status,
      serverText: store.select.serverText,
      version: store.select.version,
      onEdit: store.commands.edited,
    }
  }),
)(NoteView)
