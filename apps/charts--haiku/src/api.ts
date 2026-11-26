import { Schema } from "effect"

export const SalesEntry = Schema.Struct({
  month: Schema.String,
  region: Schema.String,
  sales: Schema.Int,
})

export type SalesEntry = typeof SalesEntry.Type

export const SalesRequest = Schema.Struct({
  region: Schema.String,
  from: Schema.String,
  to: Schema.String,
})

export type SalesRequest = typeof SalesRequest.Type

export const SalesParams = Schema.Struct({
  region: Schema.optional(Schema.String),
  from: Schema.optional(Schema.String),
  to: Schema.optional(Schema.String),
})

export type SalesParams = typeof SalesParams.Type
