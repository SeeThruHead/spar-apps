import { Effect, Option, Schema } from "effect"
import { Store } from "spar"
import { Server } from "./server/Server.ts"

export const Note = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  body: Schema.String,
})

export type Note = typeof Note.Type

const Change = Schema.Struct({
  key: Schema.String,
  kind: Schema.Literals(["save", "delete"]),
  id: Schema.String,
  title: Schema.String,
  body: Schema.String,
})

type Change = typeof Change.Type

const State = Schema.Struct({
  notes: Schema.Array(Note),
  nextNote: Schema.Int,
  changes: Schema.Array(Change),
  nextKey: Schema.Int,
  phase: Schema.Literals(["idle", "sending", "retrying"]),
  epoch: Schema.Int,
})

type State = typeof State.Type

const initialState: State = {
  notes: [
    { id: "n1", title: "Shopping", body: "Milk, eggs, bread" },
    { id: "n2", title: "Ideas", body: "Write a short story" },
  ],
  nextNote: 3,
  changes: [],
  nextKey: 1,
  phase: "idle",
  epoch: 0,
}

const queued = (
  state: State,
  kind: Change["kind"],
  id: string,
  title: string,
  body: string,
): State => ({
  ...state,
  changes: [...state.changes, { key: `k${state.nextKey}`, kind, id, title, body }],
  nextKey: state.nextKey + 1,
})

const withNote = (state: State, title: string, body: string): State => {
  const id = `n${state.nextNote}`

  return queued(
    { ...state, notes: [...state.notes, { id, title, body }], nextNote: state.nextNote + 1 },
    "save",
    id,
    title,
    body,
  )
}

const edited = (state: State, id: string, title: string, body: string): State => {
  const found = state.notes.find((note) => note.id === id)

  return found === undefined || (found.title === title && found.body === body)
    ? state
    : queued(
        {
          ...state,
          notes: state.notes.map((note) => (note.id === id ? { id, title, body } : note)),
        },
        "save",
        id,
        title,
        body,
      )
}

const removed = (state: State, id: string): State =>
  queued({ ...state, notes: state.notes.filter((note) => note.id !== id) }, "delete", id, "", "")

export class NotesStore extends Store.Tag<NotesStore>()("offline-notes/Notes", {
  state: State,
  initialState,
  actions: {
    noteAdded: Store.action(
      Schema.Struct({ title: Schema.String, body: Schema.String }),
      (state: State, { title, body }): State => withNote(state, title, body),
    ),
    noteSaved: Store.action(
      Schema.Struct({ id: Schema.String, title: Schema.String, body: Schema.String }),
      (state: State, { id, title, body }): State => edited(state, id, title, body),
    ),
    noteDeleted: Store.action(Schema.Struct({ id: Schema.String }), (state: State, { id }): State =>
      removed(state, id),
    ),
    sessionStarted: Store.action(
      Schema.Void,
      (state: State, _payload: void): State => ({ ...state, phase: "idle" }),
    ),
    wentOnline: Store.action(Schema.Void, (state: State, _payload: void): State =>
      state.phase === "retrying" ? { ...state, phase: "idle" } : state,
    ),
    sendChecked: Store.action(Schema.Void, (state: State, _payload: void): State => state),
    sendStarted: Store.action(
      Schema.Struct({ change: Change, epoch: Schema.Int }),
      (state: State, { epoch }): State => ({ ...state, phase: "sending", epoch }),
      (state: State) => (state.phase === "idle" ? null : "A call is already under way"),
    ),
    sendFinished: Store.action(
      Schema.Struct({ key: Schema.String, epoch: Schema.Int, ok: Schema.Boolean }),
      (state: State, { key, ok }): State =>
        ok
          ? {
              ...state,
              changes: state.changes.filter((change) => change.key !== key),
              phase: "idle",
            }
          : { ...state, phase: "retrying" },
      (state: State) => (state.phase === "sending" ? null : "No call is under way"),
    ),
    retryDue: Store.action(
      Schema.Struct({ epoch: Schema.Int }),
      (state: State, _payload: { readonly epoch: number }): State => ({ ...state, phase: "idle" }),
      (state: State, payload: { readonly epoch: number }): string | null =>
        state.phase === "retrying" && state.epoch === payload.epoch
          ? null
          : "The retry was overtaken",
    ),
  },
  selectors: {
    notes: Store.selector(Schema.Array(Note), (state: State) => state.notes),
    waiting: Store.selector(Schema.Int, (state: State) => state.changes.length),
  },
}) {}

const sendChecked = Store.after(NotesStore.actions.sendChecked, (_payload, state: State, send) =>
  Option.match(Option.fromNullishOr(state.changes[0]), {
    onNone: () => Effect.void,
    onSome: (change) =>
      state.phase === "idle"
        ? send(NotesStore.actions.sendStarted, { change, epoch: state.epoch + 1 })
        : Effect.void,
  }),
)

const sendOne = Store.after(
  NotesStore.actions.sendStarted,
  Effect.fnUntraced(function* ({ change, epoch }, _state: State, send) {
    const server = yield* Server

    const answer =
      change.kind === "save"
        ? server.saveNote({
            id: change.id,
            title: change.title,
            body: change.body,
            idempotencyKey: change.key,
          })
        : server.deleteNote({ id: change.id, idempotencyKey: change.key })

    yield* Effect.catchTag(
      Effect.andThen(
        answer,
        send(NotesStore.actions.sendFinished, { key: change.key, epoch, ok: true }),
      ),
      "ServerUnreachable",
      () => send(NotesStore.actions.sendFinished, { key: change.key, epoch, ok: false }),
    )
  }),
)

const afterSendFinished = Store.after(
  NotesStore.actions.sendFinished,
  (payload, _state: State, send) =>
    payload.ok
      ? send(NotesStore.actions.sendChecked, undefined)
      : Effect.andThen(
          Effect.sleep("1 second"),
          send(NotesStore.actions.retryDue, { epoch: payload.epoch }),
        ),
)

const checkAfterAdd = Store.after(NotesStore.actions.noteAdded, (_payload, _state: State, send) =>
  send(NotesStore.actions.sendChecked, undefined),
)

const checkAfterSave = Store.after(NotesStore.actions.noteSaved, (_payload, _state: State, send) =>
  send(NotesStore.actions.sendChecked, undefined),
)

const checkAfterDelete = Store.after(
  NotesStore.actions.noteDeleted,
  (_payload, _state: State, send) => send(NotesStore.actions.sendChecked, undefined),
)

const checkAfterStart = Store.after(
  NotesStore.actions.sessionStarted,
  (_payload, _state: State, send) => send(NotesStore.actions.sendChecked, undefined),
)

const checkAfterOnline = Store.after(
  NotesStore.actions.wentOnline,
  (_payload, _state: State, send) => send(NotesStore.actions.sendChecked, undefined),
)

const checkAfterRetry = Store.after(NotesStore.actions.retryDue, (_payload, _state: State, send) =>
  send(NotesStore.actions.sendChecked, undefined),
)

export const NotesStoreLive = NotesStore.layerDurable({}, [
  sendChecked,
  sendOne,
  afterSendFinished,
  checkAfterAdd,
  checkAfterSave,
  checkAfterDelete,
  checkAfterStart,
  checkAfterOnline,
  checkAfterRetry,
])
