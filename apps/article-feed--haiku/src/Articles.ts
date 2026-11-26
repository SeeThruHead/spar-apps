import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Article, Author } from "./api.ts"
import { Server } from "./server/Server.ts"

export class CallsQuery extends Query.Tag<CallsQuery>()("article-feed/Calls", {
  input: Schema.Void,
  success: Schema.Int,
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.calls),
  staleAfter: "0 millis",
}) {}

export class ArticlesQuery extends Query.Tag<ArticlesQuery>()("article-feed/Articles", {
  input: Schema.Void,
  success: Schema.Array(Article),
  failure: Schema.String,
  load: () =>
    Effect.gen(function* () {
      const server = yield* Server
      const articles = yield* server.articles

      yield* CallsQuery.invalidate

      return articles
    }),
}) {}

export class AuthorQuery extends Query.Tag<AuthorQuery>()("article-feed/Author", {
  input: Schema.String,
  success: Author,
  failure: Schema.String,
  load: (authorId: string) =>
    Effect.gen(function* () {
      const server = yield* Server
      const author = yield* server.author(authorId)

      yield* CallsQuery.invalidate

      return author
    }),
}) {}
