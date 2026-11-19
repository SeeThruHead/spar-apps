import { Effect } from "effect"
import { Props, Reactive, View } from "spar"
import { ArticleCardView } from "./ArticleCardView.tsx"
import { Article } from "./model.ts"
import { AuthorQuery } from "./queries.ts"

export const ArticleCard = View.taking(
  { article: Props.Reactive(Article) },
  Effect.fnUntraced(function* ({ article }) {
    const author = yield* AuthorQuery.ask(Reactive.map(article, (now) => now.authorId))

    return {
      title: Reactive.map(article, (now) => now.title),
      author: Reactive.map(author.value, (found) => found?.name ?? "..."),
    }
  }),
)(ArticleCardView)
