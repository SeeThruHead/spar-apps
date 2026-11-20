import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Server } from "./server/Server.ts"
import type { Change } from "./server/Server.ts"

export const Row = Schema.Struct({
  permission: Schema.String,
  viewer: Schema.Boolean,
  editor: Schema.Boolean,
})

export type Row = typeof Row.Type

const Role = Schema.Literals(["Viewer", "Editor"])

const State = Schema.Struct({
  saved: Schema.Array(Row),
  draft: Schema.Array(Row),
  phase: Schema.Literals(["idle", "saving"]),
  result: Schema.String,
  lastSave: Schema.Array(Schema.String),
})

type State = typeof State.Type

const row = (permission: string, viewer: boolean, editor: boolean): Row => ({
  permission,
  viewer,
  editor,
})

const rows: ReadonlyArray<Row> = [
  row("View dashboard", true, true),
  row("View reports", true, true),
  row("Export reports", false, true),
  row("Create posts", false, true),
  row("Edit posts", false, true),
  row("Delete posts", false, false),
  row("Publish posts", false, true),
  row("Manage comments", false, true),
  row("Manage users", false, false),
  row("Change settings", false, false),
]

const initialState: State = {
  saved: rows,
  draft: rows,
  phase: "idle",
  result: "",
  lastSave: [],
}

const roles = ["Viewer", "Editor"] as const

const cell = (target: Row, role: "Viewer" | "Editor"): boolean =>
  role === "Viewer" ? target.viewer : target.editor

const flipped = (target: Row, role: "Viewer" | "Editor"): Row =>
  role === "Viewer" ? { ...target, viewer: !target.viewer } : { ...target, editor: !target.editor }

const savedCell = (state: State, permission: string, role: "Viewer" | "Editor"): boolean =>
  state.saved.some((was) => was.permission === permission && cell(was, role))

export const changesOf = (state: State): ReadonlyArray<Change> =>
  state.draft.flatMap((now) =>
    roles
      .filter((role) => cell(now, role) !== savedCell(state, now.permission, role))
      .map((role) => ({ role, permission: now.permission, granted: cell(now, role) })),
  )

const describe = (change: Change): string =>
  change.granted
    ? `Granted ${change.permission} to ${change.role}`
    : `Revoked ${change.permission} from ${change.role}`

const plural = (count: number, one: string, many: string): string =>
  count === 1 ? one : many

const changesText = (state: State): string => {
  const count = changesOf(state).length
  return count === 0 ? "No unsaved changes" : `${count} unsaved ${plural(count, "change", "changes")}`
}

const whileSaving = (state: State): string | null =>
  state.phase === "saving" ? "A save is in progress" : null

const cannotSave = (state: State): string | null =>
  state.phase === "saving"
    ? "A save is in progress"
    : changesOf(state).length === 0
      ? "There are no changes to save"
      : null

export class PermissionsStore extends Store.Tag<PermissionsStore>()("permissions/Permissions", {
  state: State,
  initialState,
  actions: {
    toggled: Store.action(
      Schema.Struct({ permission: Schema.String, role: Role }),
      (
        state: State,
        { permission, role }: { readonly permission: string; readonly role: "Viewer" | "Editor" },
      ): State => ({
        ...state,
        result: "",
        draft: state.draft.map((now) =>
          now.permission === permission ? flipped(now, role) : now,
        ),
      }),
      whileSaving,
    ),
    discarded: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, draft: state.saved }),
      whileSaving,
    ),
    saveClicked: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, phase: "saving", result: "Saving..." }),
      cannotSave,
    ),
    saveCompleted: Store.action(
      Schema.Struct({ saved: Schema.Int }),
      (state: State, { saved }: { readonly saved: number }): State => ({
        ...state,
        saved: state.draft,
        phase: "idle",
        result: `Saved ${saved} ${plural(saved, "change", "changes")}`,
        lastSave: changesOf(state).map(describe),
      }),
      (state: State) => (state.phase === "idle" ? "No save is in progress" : null),
    ),
  },
  selectors: {
    rows: Store.selector(Schema.Array(Row), (state: State) => state.draft),
    changes: Store.selector(Schema.String, changesText),
    saving: Store.selector(Schema.Boolean, (state: State) => state.phase === "saving"),
    saveDisabled: Store.selector(
      Schema.Boolean,
      (state: State) => state.phase === "saving" || changesOf(state).length === 0,
    ),
    result: Store.selector(Schema.String, (state: State) => state.result),
    hasSaved: Store.selector(Schema.Boolean, (state: State) => state.lastSave.length > 0),
    lastSave: Store.selector(Schema.Array(Schema.String), (state: State) => state.lastSave),
  },
}) {}

export const saveAfter = Store.after(
  PermissionsStore.actions.saveClicked,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* Server
    const answer = yield* server.saveChanges(changesOf(state))

    yield* send(PermissionsStore.actions.saveCompleted, { saved: answer.saved })
  }),
)
