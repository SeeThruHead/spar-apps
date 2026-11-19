import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { ArticleCard } from "./ArticleCard.ts"
import { ArticleFeedView, ArticleListView, LoadingView } from "./FeedView.tsx"
import type { Article } from "./model.ts"
import { ArticlesQuery } from "./queries.ts"
import { Server } from "./server/Server.ts"

export const Feed = View.connect(
  Effect.fnUntraced(function* () {
    const server = yield* Server
    const articles = yield* ArticlesQuery.ask()

    const rows = yield* pipe(
      Reactive.map(articles.value, (loaded) => loaded ?? []),
      Reactive.mapBy(
        (article: Article) => String(article.id),
        ArticleCard,
        (article) => ({ article }),
      ),
    )

    const status = yield* pipe(
      articles.loading,
      Reactive.when(LoadingView, { text: "Loading articles" }),
    )

    const list = yield* pipe(
      Reactive.map(articles.loading, (now) => !now),
      Reactive.when(ArticleListView, { rows }),
    )

    return {
      status,
      list,
      calls: Reactive.fromSubscriptionRef(server.calls),
      onReload: articles.refetch,
    }
  }),
)(ArticleFeedView)
