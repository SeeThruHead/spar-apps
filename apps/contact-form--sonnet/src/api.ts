import { Schema } from "effect"

export class MessageRejected extends Schema.TaggedError<
  MessageRejected,
  { readonly brand: unique symbol }
>()("MessageRejected", { fields: Schema.Record(Schema.String, Schema.String) }) {}

export const Outgoing = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  topic: Schema.String,
  message: Schema.String,
})

export type Outgoing = typeof Outgoing.Type

export const Receipt = Schema.Struct({ reference: Schema.String })

export type Receipt = typeof Receipt.Type
