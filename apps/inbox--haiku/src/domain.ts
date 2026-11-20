import { Schema } from "effect"

export const Folder = Schema.Literals(["Inbox", "Archive"])

export type Folder = typeof Folder.Type

export const Message = Schema.Struct({
  id: Schema.Int,
  from: Schema.String,
  subject: Schema.String,
  body: Schema.String,
  folder: Folder,
  read: Schema.Boolean,
})

export type Message = typeof Message.Type
