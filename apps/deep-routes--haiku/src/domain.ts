import { Schema } from "effect"

export const Named = Schema.Struct({ name: Schema.String })

export type Named = typeof Named.Type

export const DocumentInfo = Schema.Struct({ title: Schema.String, authorId: Schema.String })

export type DocumentInfo = typeof DocumentInfo.Type
