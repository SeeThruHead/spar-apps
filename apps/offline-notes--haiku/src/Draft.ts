import { Schema } from "effect"

export const Draft = Schema.Struct({
  title: Schema.String.check(
    Schema.makeFilter((text) => text.trim().length > 0 || "Title is required"),
  ),
  body: Schema.String,
})
