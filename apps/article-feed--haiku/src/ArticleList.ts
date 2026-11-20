import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { Article } from "./model.ts"
import { ArticleCardView, ArticleListView } from "./ArticleViews.tsx"
import { AuthorQuery } from "./queries.ts"

const ArticleCard = View.taking(
  { article: Props.Reactive(Article) },
  Effect.fnUntraced(function* ({ article }) {
    const author = yield* AuthorQuery.ask(Reactive.map(article, (now) => now.authorId))

    return {
      title: Reactive.map(article, (now) => now.title),
      byline: Reactive.map(author.value, (found) => `By ${found?.name ?? "..."}`),
    }
  }),
)(ArticleCardView)

export const ArticleList = View.taking(
  { articles: Props.Reactive(Schema.Array(Article)) },
  Effect.fnUntraced(function* ({ articles }) {
    return {
      rows: yield* pipe(
        articles,
        Reactive.mapBy(
          (article: Article) => String(article.id),
          ArticleCard,
          (article) => ({ article }),
        ),
      ),
    }
  }),
)(ArticleListView)
