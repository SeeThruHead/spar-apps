import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Article, Author, ServerUnreachable } from "./model.ts"
import { Server } from "./server/Server.ts"

export class ArticlesQuery extends Query.Tag<ArticlesQuery>()("article-feed/Articles", {
  input: Schema.Void,
  success: Schema.Array(Article),
  failure: ServerUnreachable,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.articles),
  staleAfter: "30 seconds",
}) {}

export class AuthorQuery extends Query.Tag<AuthorQuery>()("article-feed/Author", {
  input: Schema.String,
  success: Author,
  failure: ServerUnreachable,
  load: (authorId) => Effect.flatMap(Effect.service(Server), (server) => server.author(authorId)),
  staleAfter: "30 seconds",
}) {}
