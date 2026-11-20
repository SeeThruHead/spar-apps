import { Props, Reactive, compose, withHandlers, withProps, withQuery } from "spar"
import { AuthorQuery } from "./Articles.ts"
import { Article } from "./data.ts"

export const ArticleCard = compose(
  withProps({ article: Props.Reactive(Article) }),
  withQuery("author", AuthorQuery, (props) => Reactive.map(props.article, (now) => now.authorId)),
  withHandlers((props) => ({
    title: Reactive.map(props.article, (now) => now.title),
    byline: Reactive.map(props.author.value, (found) => `By ${found?.name ?? "..."}`),
  })),
)((props) => (
  <article aria-label={props.title}>
    <h2>{props.title}</h2>
    <p>{props.byline}</p>
  </article>
))
