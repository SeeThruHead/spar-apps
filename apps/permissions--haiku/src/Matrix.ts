import { Schema } from "effect"

export const Role = Schema.Literals(["Viewer", "Editor"])

export type Role = typeof Role.Type

export const roles: ReadonlyArray<Role> = ["Viewer", "Editor"]

export const Cells = Schema.Struct({
  Viewer: Schema.Boolean,
  Editor: Schema.Boolean,
})

export type Cells = typeof Cells.Type

export const Row = Schema.Struct({
  permission: Schema.String,
  saved: Cells,
  draft: Cells,
})

export type Row = typeof Row.Type

export const Change = Schema.Struct({
  role: Role,
  permission: Schema.String,
  granted: Schema.Boolean,
})

export type Change = typeof Change.Type

const starting: ReadonlyArray<{ readonly permission: string; readonly viewer: boolean; readonly editor: boolean }> = [
  { permission: "View dashboard", viewer: true, editor: true },
  { permission: "View reports", viewer: true, editor: true },
  { permission: "Export reports", viewer: false, editor: true },
  { permission: "Create posts", viewer: false, editor: true },
  { permission: "Edit posts", viewer: false, editor: true },
  { permission: "Delete posts", viewer: false, editor: false },
  { permission: "Publish posts", viewer: false, editor: true },
  { permission: "Manage comments", viewer: false, editor: true },
  { permission: "Manage users", viewer: false, editor: false },
  { permission: "Change settings", viewer: false, editor: false },
]

export const initialRows: ReadonlyArray<Row> = starting.map((item) => ({
  permission: item.permission,
  saved: { Viewer: item.viewer, Editor: item.editor },
  draft: { Viewer: item.viewer, Editor: item.editor },
}))

export const changesOf = (rows: ReadonlyArray<Row>): ReadonlyArray<Change> =>
  rows.flatMap((row) =>
    roles
      .filter((role) => row.draft[role] !== row.saved[role])
      .map((role) => ({ role, permission: row.permission, granted: row.draft[role] })),
  )
