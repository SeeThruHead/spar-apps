import { Props, Reactive, compose, withProps, withQuery } from "spar"
import { Article } from "./domain.ts"
import { AuthorQuery } from "./queries.ts"

export const ArticleCard = compose(
  withProps({ article: Props.Reactive(Article) }),
  withQuery("author", AuthorQuery, (props) =>
    Reactive.map(props.article, (article) => article.authorId),
  ),
)((props) => (
  <article aria-label={Reactive.map(props.article, (article) => article.title)}>
    <h2>{Reactive.map(props.article, (article) => article.title)}</h2>
    <p>By {Reactive.map(props.author.value, (found) => found?.name ?? "...")}</p>
  </article>
))
