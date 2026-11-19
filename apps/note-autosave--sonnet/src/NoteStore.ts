import { Duration, Effect, Schema } from "effect"
import { Store } from "spar"
import { Note } from "./api.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  draft: Schema.String,
  sent: Schema.String,
  phase: Schema.Literals(["idle", "saving"]),
  saved: Schema.Boolean,
  serverText: Schema.String,
  serverVersion: Schema.Finite,
})

type State = typeof State.Type

const initialState: State = {
  draft: "",
  sent: "",
  phase: "idle",
  saved: false,
  serverText: "",
  serverVersion: 0,
}

const statusOf = (state: State): string => {
  if (state.phase === "saving") return "Saving"
  if (state.draft !== state.sent) return "Unsaved changes"
  return state.saved ? `Saved, version ${state.serverVersion}` : "Nothing to save"
}

const settledRefusal = (state: State, text: string): string | null => {
  if (state.phase === "saving") return "A save is running"
  if (text !== state.draft) return "A newer edit exists"
  return text === state.sent ? "Nothing to save" : null
}

export class NoteStore extends Store.Tag<NoteStore>()("note/NoteStore", {
  state: State,
  initialState,
  actions: {
    edited: Store.action(
      Schema.String,
      (state: State, text: string): State => ({ ...state, draft: text }),
    ),
    settled: Store.action(
      Schema.String,
      (state: State): State => ({ ...state, phase: "saving", sent: state.draft }),
      settledRefusal,
    ),
    saved: Store.action(
      Note,
      (state: State, note: Note): State => ({
        ...state,
        phase: "idle",
        saved: true,
        serverText: note.text,
        serverVersion: note.version,
        draft: state.draft === state.sent ? note.text : state.draft,
      }),
      (state) => (state.phase === "saving" ? null : "No save is running"),
    ),
  },
  selectors: {
    text: Store.selector(Schema.String, (state: State) => state.draft),
    status: Store.selector(Schema.String, statusOf),
    serverText: Store.selector(Schema.String, (state: State) => state.serverText),
    serverVersion: Store.selector(Schema.String, (state: State) => String(state.serverVersion)),
  },
}) {}

export const settleAfterPause = Store.after(
  NoteStore.actions.edited,
  (text: string, _state: State, send) =>
    Effect.andThen(
      Effect.sleep(Duration.millis(400)),
      send(NoteStore.actions.settled, text),
    ),
)

export const saveToServer = Store.after(
  NoteStore.actions.settled,
  (text: string, _state: State, send) =>
    Effect.gen(function* () {
      const server = yield* Server
      const note = yield* server.save(text)

      yield* send(NoteStore.actions.saved, note)
    }),
)

export const catchUp = Store.after(NoteStore.actions.saved, (_note: Note, state: State, send) =>
  state.draft === state.sent
    ? Effect.void
    : Effect.andThen(
        Effect.sleep(Duration.millis(400)),
        send(NoteStore.actions.settled, state.draft),
      ),
)
