import { Effect, Schema } from "effect"
import { Query } from "spar"
import { CallsStore } from "./CallsStore.ts"
import { Article, ArticleServer, Author } from "./server/ArticleServer.ts"

export class FeedUnavailable extends Schema.TaggedError<
  FeedUnavailable,
  { readonly brand: unique symbol }
>()("FeedUnavailable", {}) {}

const loadArticles = Effect.fn("ArticleQueries.articles")(function* () {
  const server = yield* ArticleServer
  const calls = yield* CallsStore
  const feed = yield* server.articles()

  yield* calls.commands.answered()

  return feed
})

const loadAuthor = Effect.fn("ArticleQueries.author")(function* (authorId: string) {
  const server = yield* ArticleServer
  const calls = yield* CallsStore
  const author = yield* server.author(authorId)

  yield* calls.commands.answered()

  return author
})

export class ArticlesQuery extends Query.Tag<ArticlesQuery>()("article-feed/Articles", {
  input: Schema.Void,
  success: Schema.Array(Article),
  failure: FeedUnavailable,
  load: () => loadArticles(),
}) {}

export class AuthorQuery extends Query.Tag<AuthorQuery>()("article-feed/Author", {
  input: Schema.String,
  success: Author,
  failure: FeedUnavailable,
  load: (authorId: string) => loadAuthor(authorId),
}) {}
