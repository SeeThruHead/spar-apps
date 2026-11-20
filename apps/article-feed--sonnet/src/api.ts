import { Schema } from "effect"

export class ServerUnreachable extends Schema.TaggedError<
  ServerUnreachable,
  { readonly brand: unique symbol }
>()("ServerUnreachable", {}) {
  override get message() {
    return "The server did not answer."
  }
}

export const Article = Schema.Struct({
  id: Schema.Int,
  title: Schema.String,
  authorId: Schema.String,
})

export type Article = typeof Article.Type

export const Author = Schema.Struct({ name: Schema.String })

export type Author = typeof Author.Type
