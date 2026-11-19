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

export const articles: ReadonlyArray<Article> = [
  { id: 1, title: "Typed routes", authorId: "ada" },
  { id: 2, title: "Queries without waterfalls", authorId: "grace" },
  { id: 3, title: "A store is a state machine", authorId: "ada" },
  { id: 4, title: "Forms that validate", authorId: "alan" },
  { id: 5, title: "One trace per click", authorId: "grace" },
  { id: 6, title: "Server rendering", authorId: "ada" },
  { id: 7, title: "The outbox", authorId: "alan" },
  { id: 8, title: "Keyed lists", authorId: "grace" },
]

export const authorNames: Readonly<Record<string, string>> = {
  ada: "Ada Lovelace",
  grace: "Grace Hopper",
  alan: "Alan Turing",
}
