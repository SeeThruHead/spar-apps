import { AsyncResult } from "effect/reactivity"
import { Props, Reactive, compose, withHandlers, withProps, withQuery } from "spar"
import { AuthorQuery } from "./ArticleQueries.ts"
import { Article } from "./server/ArticleServer.ts"

export const ArticleCard = compose(
  withProps({ article: Props.Reactive(Article) }),
  withQuery("author", AuthorQuery, (props) => Reactive.map(props.article, (now) => now.authorId)),
  withHandlers((props) => ({
    byline: Reactive.map(props.author.result, (result) =>
      AsyncResult.match(result, {
        onInitial: () => "By ...",
        onFailure: () => "By ...",
        onSuccess: ({ value }) => `By ${value.name}`,
      }),
    ),
  })),
)((props) => (
  <article role="article" class="card" aria-label={Reactive.map(props.article, (now) => now.title)}>
    <h2>{Reactive.map(props.article, (now) => now.title)}</h2>
    <p>{props.byline}</p>
  </article>
))
