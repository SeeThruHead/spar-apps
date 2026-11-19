import { Effect, Schema } from "effect"
import { Store } from "spar"
import { NoteServer } from "./server/NoteServer.ts"

const State = Schema.Struct({
  text: Schema.String,
  sent: Schema.String,
  phase: Schema.Literals(["idle", "saving"]),
  serverText: Schema.String,
  serverVersion: Schema.Int,
})

type State = typeof State.Type

const Saved = Schema.Struct({ text: Schema.String, version: Schema.Int })

type Saved = typeof Saved.Type

const initialState: State = {
  text: "",
  sent: "",
  phase: "idle",
  serverText: "",
  serverVersion: 0,
}

const statusOf = (state: State): string => {
  if (state.phase === "saving") return "Saving"
  if (state.text !== state.sent) return "Unsaved changes"
  if (state.serverVersion === 0) return "Nothing to save"
  return `Saved, version ${state.serverVersion}`
}

const quietGuard = (state: State, text: string): string | null => {
  if (text !== state.text) return "A newer edit is waiting"
  if (state.phase === "saving") return "A save is already running"
  if (text === state.sent) return "Nothing to save"
  return null
}

export class NoteStore extends Store.Tag<NoteStore>()("notes/NoteStore", {
  state: State,
  initialState,
  actions: {
    edited: Store.action(
      Schema.String,
      (state: State, text: string): State => ({ ...state, text }),
    ),
    quieted: Store.action(
      Schema.String,
      (state: State, text: string): State => ({ ...state, sent: text, phase: "saving" }),
      quietGuard,
    ),
    saved: Store.action(
      Saved,
      (state: State, saved: Saved): State => ({
        ...state,
        text: saved.text,
        sent: saved.text,
        phase: "idle",
        serverText: saved.text,
        serverVersion: saved.version,
      }),
    ),
  },
  selectors: {
    text: Store.selector(Schema.String, (state: State) => state.text),
    status: Store.selector(Schema.String, statusOf),
    serverText: Store.selector(Schema.String, (state: State) => state.serverText),
    serverVersion: Store.selector(Schema.Int, (state: State) => state.serverVersion),
  },
}) {}

export const quietAfterEdit = Store.after(
  NoteStore.actions.edited,
  (text: string, _state: State, send) =>
    Effect.andThen(Effect.sleep("400 millis"), send(NoteStore.actions.quieted, text)),
)

export const saveAfterQuiet = Store.after(
  NoteStore.actions.quieted,
  (text: string, _state: State, send) =>
    Effect.gen(function* () {
      const server = yield* NoteServer
      const saved: Saved = yield* server.save(text)

      yield* send(NoteStore.actions.saved, saved)
    }),
)
