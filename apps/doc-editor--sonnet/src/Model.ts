import { Schema } from "effect"

export const Section = Schema.Struct({
  id: Schema.String,
  heading: Schema.String,
  body: Schema.String,
})

export type Section = typeof Section.Type

export const Sections = Schema.Array(Section)
