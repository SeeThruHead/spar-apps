import { Schema } from "effect"

export const Incoming = Schema.Struct({ author: Schema.String, text: Schema.String })

export type Incoming = typeof Incoming.Type

export class SendFailed extends Schema.TaggedError<SendFailed, { readonly brand: unique symbol }>()(
  "SendFailed",
  {},
) {}
