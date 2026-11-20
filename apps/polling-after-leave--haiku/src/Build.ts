import { Schema } from "effect"

export const Build = Schema.Struct({
  build: Schema.String,
  project: Schema.String,
  status: Schema.Literals(["Running", "Passed", "Failed"]),
})

export type Build = typeof Build.Type
