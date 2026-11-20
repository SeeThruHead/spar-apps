import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Cells, Change, Role, Row, changesOf, initialRows } from "./Matrix.ts"
import { PermissionsServer } from "./server/PermissionsServer.ts"

const State = Schema.Struct({
  rows: Schema.Array(Row),
  phase: Schema.Literals(["idle", "saving"]),
  result: Schema.NullOr(Schema.Int),
  lastSave: Schema.NullOr(Schema.Array(Change)),
})

type State = typeof State.Type

const initialState: State = {
  rows: initialRows,
  phase: "idle",
  result: null,
  lastSave: null,
}

const Toggle = Schema.Struct({
  permission: Schema.String,
  role: Role,
})

const Saved = Schema.Struct({
  saved: Schema.Int,
  changes: Schema.Array(Change),
})

const flipped = (cells: Cells, role: Role): Cells =>
  role === "Viewer" ? { ...cells, Viewer: !cells.Viewer } : { ...cells, Editor: !cells.Editor }

const whileSaving =
  (reason: string) =>
  (state: State): string | null =>
    state.phase === "saving" ? reason : null

const noChanges = (state: State): string | null =>
  changesOf(state.rows).length === 0 ? "There are no changes to save" : null

const saveRefusal = (state: State): string | null =>
  state.phase === "saving" ? "A save is already in progress" : noChanges(state)

const savedText = (count: number): string => (count === 1 ? "Saved 1 change" : `Saved ${count} changes`)

const resultText = (state: State): string => {
  if (state.phase === "saving") return "Saving..."
  if (state.result === null) return ""
  return savedText(state.result)
}

export class PermissionsStore extends Store.Tag<PermissionsStore>()("permissions/Matrix", {
  state: State,
  initialState,
  actions: {
    toggled: Store.action(
      Toggle,
      (state: State, { permission, role }): State => ({
        ...state,
        result: null,
        rows: state.rows.map((row) =>
          row.permission === permission ? { ...row, draft: flipped(row.draft, role) } : row,
        ),
      }),
      whileSaving("Changes wait until the save is done"),
    ),
    saveRequested: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, phase: "saving", result: null }),
      saveRefusal,
    ),
    saved: Store.action(
      Saved,
      (state: State, { saved, changes }): State => ({
        ...state,
        phase: "idle",
        result: saved,
        lastSave: changes,
        rows: state.rows.map((row) => ({ ...row, saved: row.draft })),
      }),
      (state: State) => (state.phase === "saving" ? null : "No save is in progress"),
    ),
    discarded: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        rows: state.rows.map((row) => ({ ...row, draft: row.saved })),
      }),
      whileSaving("Discard waits until the save is done"),
    ),
  },
  selectors: {
    rows: Store.selector(Schema.Array(Row), (state: State) => state.rows),
    changes: Store.selector(Schema.Array(Change), (state: State) => changesOf(state.rows)),
    busy: Store.selector(Schema.Boolean, (state: State) => state.phase === "saving"),
    actionsOff: Store.selector(
      Schema.Boolean,
      (state: State) => state.phase === "saving" || changesOf(state.rows).length === 0,
    ),
    saveResult: Store.selector(Schema.String, resultText),
    lastSave: Store.selector(Schema.NullOr(Schema.Array(Change)), (state: State) => state.lastSave),
  },
}) {}

export const saveAfter = Store.after(
  PermissionsStore.actions.saveRequested,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* PermissionsServer
    const changes = changesOf(state.rows)
    const answer = yield* server.saveChanges(changes)

    yield* send(PermissionsStore.actions.saved, { saved: answer.saved, changes })
  }),
)
