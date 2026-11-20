import { Schema } from "effect"

export const accountKey = "atlas-test-key-not-a-secret"

export const Placed = Schema.Struct({
  status: Schema.Literals(["ok"]),
  label: Schema.String,
  x: Schema.Finite,
  y: Schema.Finite,
})

export type Placed = typeof Placed.Type

export const NoMatch = Schema.Struct({ status: Schema.Literals(["no-match"]) })

export const Refused = Schema.Struct({ status: Schema.Literals(["denied"]) })

export const Answer = Schema.Union([Placed, NoMatch, Refused])

export type Answer = typeof Answer.Type
