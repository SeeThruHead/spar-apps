import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Article, Author } from "./data.ts"
import { Server } from "./server/Server.ts"

export class ArticlesQuery extends Query.Tag<ArticlesQuery>()("article-feed/Articles", {
  input: Schema.Void,
  success: Schema.Array(Article),
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.articles),
}) {}

export class AuthorQuery extends Query.Tag<AuthorQuery>()("article-feed/Author", {
  input: Schema.String,
  success: Author,
  failure: Schema.String,
  load: (authorId: string) =>
    Effect.flatMap(Effect.service(Server), (server) => server.author(authorId)),
  staleAfter: "1 hour",
}) {}
