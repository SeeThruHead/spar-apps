import { Schema } from "effect"

export const Note = Schema.Struct({
  text: Schema.String,
  version: Schema.Finite,
})

export type Note = typeof Note.Type
