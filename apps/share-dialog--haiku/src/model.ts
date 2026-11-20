import { Schema } from "effect"

export const Role = Schema.Literals(["Owner", "Editor", "Commenter", "Viewer"])

export type Role = typeof Role.Type

export const Invitable = Schema.Literals(["Viewer", "Commenter", "Editor"])

export type Invitable = typeof Invitable.Type

export const Person = Schema.Struct({
  email: Schema.String,
  role: Role,
})

export type Person = typeof Person.Type

export const Notice = Schema.Struct({
  kind: Schema.Literals(["alert", "status"]),
  text: Schema.String,
})

export type Notice = typeof Notice.Type

export const startingPeople: ReadonlyArray<Person> = [
  { email: "mara@example.test", role: "Owner" },
  { email: "jun@example.test", role: "Editor" },
  { email: "lena@example.test", role: "Viewer" },
]
