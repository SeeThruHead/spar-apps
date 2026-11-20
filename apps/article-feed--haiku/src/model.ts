import { Schema } from "effect"

export const Article = Schema.Struct({
  id: Schema.Int,
  title: Schema.String,
  authorId: Schema.String,
})

export type Article = typeof Article.Type

export const Author = Schema.Struct({ name: Schema.String })

export type Author = typeof Author.Type

export class ServerUnreachable extends Schema.TaggedError<
  ServerUnreachable,
  { readonly brand: unique symbol }
>()("ServerUnreachable", {}) {}
