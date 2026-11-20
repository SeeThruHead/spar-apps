import { Schema } from "effect"

export const Outgoing = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  topic: Schema.String,
  message: Schema.String,
})

export type Outgoing = typeof Outgoing.Type

export const Problem = Schema.Struct({
  field: Schema.Literals(["email", "message"]),
  message: Schema.String,
})

export type Problem = typeof Problem.Type

export class Rejected extends Schema.TaggedError<Rejected, { readonly brand: unique symbol }>()(
  "ContactRejected",
  { problems: Schema.Array(Problem) },
) {}

export const Reference = Schema.Struct({ reference: Schema.String })

export type Reference = typeof Reference.Type
