import { Effect, Schema, pipe } from "effect"
import { Props, Query, Reactive, View } from "spar"
import { Article, Author, ServerUnreachable } from "./api.ts"
import { CardView, FeedView, ListView, LoadingView } from "./FeedView.tsx"
import { Server } from "./server/Server.ts"

export class ArticlesQuery extends Query.Tag<ArticlesQuery>()("feed/Articles", {
  input: Schema.Void,
  success: Schema.Array(Article),
  failure: ServerUnreachable,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.articles()),
  staleAfter: "30 seconds",
}) {}

export class AuthorQuery extends Query.Tag<AuthorQuery>()("feed/Author", {
  input: Schema.String,
  success: Author,
  failure: ServerUnreachable,
  load: (authorId) => Effect.flatMap(Effect.service(Server), (server) => server.author(authorId)),
  staleAfter: "30 seconds",
}) {}

const Card = View.taking(
  { article: Props.Reactive(Article) },
  Effect.fnUntraced(function* ({ article }) {
    const author = yield* AuthorQuery.ask(Reactive.map(article, (now) => now.authorId))

    return {
      title: Reactive.map(article, (now) => now.title),
      byline: Reactive.map(author.value, (found) => (found ? `By ${found.name}` : "By ...")),
    }
  }),
)(CardView)

const List = View.taking(
  { articles: Props.Reactive(Schema.Array(Article)) },
  Effect.fnUntraced(function* ({ articles }) {
    return {
      rows: yield* pipe(
        articles,
        Reactive.mapBy(
          (article: Article) => String(article.id),
          Card,
          (article) => ({ article }),
        ),
      ),
    }
  }),
)(ListView)

export const Feed = View.connect(
  Effect.fnUntraced(function* () {
    const articles = yield* ArticlesQuery.ask()
    const server = yield* Server

    return {
      loading: yield* pipe(
        Reactive.map(articles.status, (status) => status !== "loaded"),
        Reactive.when(LoadingView, {}),
      ),
      list: yield* pipe(
        Reactive.map(articles.status, (status) => status === "loaded"),
        Reactive.when(List, { articles: Reactive.map(articles.value, (all) => all ?? []) }),
      ),
      calls: Reactive.fromSubscriptionRef(server.calls),
      onReload: articles.refetch,
    }
  }),
)(FeedView)
