import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Article, Author } from "./domain.ts"
import { Server } from "./server/Server.ts"

export class ArticlesQuery extends Query.Tag<ArticlesQuery>()("articles/Articles", {
  input: Schema.Void,
  success: Schema.Array(Article),
  failure: Schema.Never,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.articles),
}) {}

export class AuthorQuery extends Query.Tag<AuthorQuery>()("articles/Author", {
  input: Schema.String,
  success: Author,
  failure: Schema.Never,
  load: (authorId: string) =>
    Effect.flatMap(Effect.service(Server), (server) => server.author(authorId)),
  staleAfter: "1 minute",
}) {}
