import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { Change, Row } from "./Matrix.ts"
import { PermissionsStore, saveAfter } from "./PermissionsStore.ts"
import {
  LastSaveView,
  PermissionRowView,
  PermissionsView,
  SaveItemView,
} from "./PermissionsView.tsx"

const lineOf = (change: Change): string =>
  change.granted
    ? `Granted ${change.permission} to ${change.role}`
    : `Revoked ${change.permission} from ${change.role}`

const unsavedText = (changes: ReadonlyArray<Change>): string => {
  if (changes.length === 0) return "No unsaved changes"
  if (changes.length === 1) return "1 unsaved change"
  return `${changes.length} unsaved changes`
}

const LastSave = View.taking(
  { changes: Props.Reactive(Schema.Array(Change)) },
  Effect.fnUntraced(function* ({ changes }) {
    return {
      items: yield* pipe(
        changes,
        Reactive.mapBy(
          (change: Change) => `${change.permission}/${change.role}`,
          SaveItemView,
          (change) => ({ text: Reactive.map(change, lineOf) }),
        ),
      ),
    }
  }),
)(LastSaveView)

const PermissionsPanel = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* PermissionsStore

    return {
      rows: yield* pipe(
        store.select.rows,
        Reactive.mapBy(
          (row: Row) => row.permission,
          PermissionRowView,
          (row, permission) => ({
            permission,
            viewer: Reactive.map(row, (now) => now.draft.Viewer),
            editor: Reactive.map(row, (now) => now.draft.Editor),
            busy: store.select.busy,
            onViewer: store.commands.toggled({ permission, role: "Viewer" }),
            onEditor: store.commands.toggled({ permission, role: "Editor" }),
          }),
        ),
      ),
      changes: Reactive.map(store.select.changes, unsavedText),
      actionsOff: store.select.actionsOff,
      saveResult: store.select.saveResult,
      lastSave: yield* pipe(
        Reactive.map(store.select.lastSave, (saved) => saved !== null),
        Reactive.when(LastSave, {
          changes: Reactive.map(store.select.lastSave, (saved) => saved ?? []),
        }),
      ),
      onSave: store.commands.saveRequested(),
      onDiscard: store.commands.discarded(),
    }
  }),
)(PermissionsView)

export const Permissions = PermissionsStore.with(PermissionsPanel, [saveAfter])
