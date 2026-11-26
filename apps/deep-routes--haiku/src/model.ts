import { Schema } from "effect"

export const Named = Schema.Struct({ name: Schema.String })

export type Named = typeof Named.Type

export const Doc = Schema.Struct({ title: Schema.String, authorId: Schema.String })

export type Doc = typeof Doc.Type
