import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { PermissionsStore, Row } from "./PermissionsStore.ts"
import type { Row as RowType } from "./PermissionsStore.ts"
import {
  LastSaveItemView,
  LastSaveView,
  PermissionRowView,
  PermissionsView,
} from "./PermissionsView.tsx"

const PermissionRow = View.taking(
  { name: Schema.String, row: Props.Reactive(Row) },
  Effect.fnUntraced(function* ({ name, row }) {
    const store = yield* PermissionsStore

    return {
      name,
      viewer: Reactive.map(row, (now) => now.viewer),
      editor: Reactive.map(row, (now) => now.editor),
      busy: store.select.saving,
      onViewer: store.commands.toggled({ permission: name, role: "Viewer" }),
      onEditor: store.commands.toggled({ permission: name, role: "Editor" }),
    }
  }),
)(PermissionRowView)

const LastSave = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* PermissionsStore

    return {
      items: yield* pipe(
        store.select.lastSave,
        Reactive.mapBy(
          (text: string) => text,
          LastSaveItemView,
          (text) => ({ text }),
        ),
      ),
    }
  }),
)(LastSaveView)

export const Permissions = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* PermissionsStore

    return {
      rows: yield* pipe(
        store.select.rows,
        Reactive.mapBy(
          (now: RowType) => now.permission,
          PermissionRow,
          (now, name) => ({ name, row: now }),
        ),
      ),
      changes: store.select.changes,
      result: store.select.result,
      saveDisabled: store.select.saveDisabled,
      lastSave: yield* pipe(store.select.hasSaved, Reactive.when(LastSave, {})),
      onSave: store.commands.saveClicked(),
      onDiscard: store.commands.discarded(),
    }
  }),
)(PermissionsView)
