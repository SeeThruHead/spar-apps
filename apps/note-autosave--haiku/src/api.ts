import { Schema } from "effect"

export const Saved = Schema.Struct({ text: Schema.String, version: Schema.Int })

export type Saved = typeof Saved.Type
