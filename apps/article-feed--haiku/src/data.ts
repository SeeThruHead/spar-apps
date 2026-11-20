import { Schema } from "effect"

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

const names: ReadonlyArray<readonly [string, string]> = [
  ["ada", "Ada Lovelace"],
  ["grace", "Grace Hopper"],
  ["alan", "Alan Turing"],
]

export const authorOf = (authorId: string): Author => ({
  name: names.find(([id]) => id === authorId)?.[1] ?? "Unknown author",
})
