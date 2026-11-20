import { Schema } from "effect"

export const InviteRole = Schema.Literals(["Viewer", "Commenter", "Editor"])

export type InviteRole = typeof InviteRole.Type

export const Role = Schema.Literals(["Owner", "Viewer", "Commenter", "Editor"])

export type Role = typeof Role.Type

export const Person = Schema.Struct({ email: Schema.String, role: Role })

export type Person = typeof Person.Type

export const documentTitle = "Quarterly plan"

export const initialPeople: ReadonlyArray<Person> = [
  { email: "mara@example.test", role: "Owner" },
  { email: "jun@example.test", role: "Editor" },
  { email: "lena@example.test", role: "Viewer" },
]
