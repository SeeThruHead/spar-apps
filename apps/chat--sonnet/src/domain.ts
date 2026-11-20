import { Schema } from "effect"

export const Status = Schema.Literals(["Sending", "Sent", "Failed"])

export type Status = typeof Status.Type

export const Message = Schema.Struct({
  id: Schema.Int,
  author: Schema.String,
  text: Schema.String,
  status: Schema.NullOr(Status),
})

export type Message = typeof Message.Type

export const Incoming = Schema.Struct({
  author: Schema.String,
  text: Schema.String,
})

export type Incoming = typeof Incoming.Type

export const me = "You"
