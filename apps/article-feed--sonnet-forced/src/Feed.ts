import { Effect, pipe, Schema, Stream } from "effect"
import { Props, Reactive, View } from "spar"
import { Article } from "./api.ts"
import { ArticleCardView, ArticleListView, FeedLoadingView, FeedView } from "./FeedView.tsx"
import { Server } from "./server/Server.ts"

export const ArticleCard = View.taking(
  { article: Props.Reactive(Article) },
  Effect.fnUntraced(function* (props) {
    const server = yield* Server
    const article = yield* props.article.get
    const name = yield* Reactive.fromStream(
      "...",
      Stream.map(Stream.fromEffect(server.author(article.authorId)), (author) => author.name),
    )

    return {
      title: article.title,
      byline: Reactive.map(name, (shown) => `By ${shown}`),
    }
  }),
)(ArticleCardView)

export const ArticleList = View.taking(
  { articles: Schema.Array(Article) },
  Effect.fnUntraced(function* (props) {
    return {
      items: yield* pipe(
        Reactive.succeed(props.articles),
        Reactive.mapBy(
          (article: Article) => String(article.id),
          ArticleCard,
          (article) => ({ article }),
        ),
      ),
    }
  }),
)(ArticleListView)

export const Feed = pipe(
  View.connect(
    Effect.fnUntraced(function* () {
      const server = yield* Server
      const articles = yield* server.articles

      return { list: yield* View.child(ArticleList, { articles }) }
    }),
  )(FeedView),
  View.pending(FeedLoadingView),
)
