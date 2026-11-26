import { Effect, Option, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { For, Props, Reactive, Show, compose, withHandlers, withProps, withQuery } from "spar"
import { Article, type Author } from "./api.ts"
import { ArticlesQuery, AuthorQuery, CallsQuery } from "./Articles.ts"

const bylineOf = (result: AsyncResult.AsyncResult<Author, string>): string =>
  `By ${Option.getOrElse(
    Option.map(AsyncResult.value(result), (author) => author.name),
    () => "...",
  )}`

export const ArticleCard = compose(
  withProps({ article: Props.Reactive(Article) }),
  withQuery("author", AuthorQuery, (props) =>
    Reactive.map(props.article, (article) => article.authorId),
  ),
  withHandlers((props) => ({
    title: Reactive.map(props.article, (article) => article.title),
    byline: Reactive.map(props.author.result, bylineOf),
  })),
)((props) => (
  <article aria-label={props.title}>
    <h2>{props.title}</h2>
    <p>{props.byline}</p>
  </article>
))

export const ArticleList = compose(
  withProps({ articles: Props.Reactive(Schema.Array(Article)) }),
)((props) => (
  <ul aria-label="Articles">
    <For each={props.articles} by={(article) => String(article.id)}>
      {(article) => (
        <li>
          <ArticleCard article={article} />
        </li>
      )}
    </For>
  </ul>
))

const withFeed = Effect.fnUntraced(function* () {
  const articles = yield* ArticlesQuery.ask()
  const calls = yield* CallsQuery.ask()

  return {
    loading: Reactive.map(articles.result, (result) => result.waiting),
    loaded: Reactive.map(articles.result, (result) => !result.waiting),
    articles: Reactive.map(articles.result, (result) =>
      Option.getOrElse(AsyncResult.value(result), () => []),
    ),
    count: Reactive.map(calls.result, (result) =>
      Option.getOrElse(AsyncResult.value(result), () => 0),
    ),
    onReload: articles.refetch,
  }
})

export const Feed = compose(withFeed)((props) => (
  <main class="feed">
    <h1>Articles</h1>
    <p>
      Server calls <span role="status" aria-label="Server calls">{props.count}</span>
    </p>
    <p>
      <button type="button" onClick={props.onReload}>
        Reload
      </button>
    </p>
    <Show when={props.loading}>
      <p role="status">Loading articles</p>
    </Show>
    <Show when={props.loaded}>
      <ArticleList articles={props.articles} />
    </Show>
  </main>
))
