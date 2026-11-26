import { Effect, Option } from "effect"
import { AsyncResult } from "effect/reactivity"
import {
  For,
  Props,
  Reactive,
  Show,
  compose,
  withEffectProps,
  withHandlers,
  withProps,
  withQuery,
} from "spar"
import { Article } from "./model.ts"
import { ArticlesQuery, AuthorQuery } from "./queries.ts"
import { ArticleServer } from "./server/ArticleServer.ts"

function isReady<A, E>(result: AsyncResult.AsyncResult<A, E>): boolean {
  return AsyncResult.isSuccess(result) && !result.waiting
}

function rowsOf<E>(
  result: AsyncResult.AsyncResult<ReadonlyArray<Article>, E>,
): ReadonlyArray<Article> {
  return Option.getOrElse(AsyncResult.value(result), (): ReadonlyArray<Article> => [])
}

function bylineOf<E>(result: AsyncResult.AsyncResult<{ readonly name: string }, E>): string {
  return AsyncResult.match(result, {
    onInitial: () => "By ...",
    onFailure: () => "By ...",
    onSuccess: ({ value }) => `By ${value.name}`,
  })
}

const ArticleCard = compose(
  withProps({ article: Props.Reactive(Article) }),
  withQuery("author", AuthorQuery, (props) => Reactive.map(props.article, (now) => now.authorId)),
  withHandlers((props) => ({
    title: Reactive.map(props.article, (now) => now.title),
  })),
)((props) => (
  <li>
    <article aria-label={props.title}>
      <h2>{props.title}</h2>
      <p>{Reactive.map(props.author.result, bylineOf)}</p>
    </article>
  </li>
))

const withFeed = withEffectProps(
  Effect.fnUntraced(function* () {
    const articles = yield* ArticlesQuery.ask()
    const server = yield* ArticleServer

    return {
      reload: articles.refetch,
      ready: Reactive.map(articles.result, isReady),
      loading: Reactive.map(articles.result, (result) => !isReady(result)),
      shown: Reactive.map(articles.result, rowsOf),
      calls: Reactive.fromSubscriptionRef(server.answered),
    }
  }),
)

export const ArticleFeed = compose(withFeed)((props) => (
  <main>
    <h1>Articles</h1>
    <p>
      Server calls <output aria-label="Server calls">{props.calls}</output>
    </p>
    <Show when={props.loading}>
      <p role="status" aria-label="Loading articles">
        Loading articles
      </p>
    </Show>
    <Show when={props.ready}>
      <ul aria-label="Articles">
        <For each={props.shown} by={(article) => article.id}>
          {(article) => <ArticleCard article={article} />}
        </For>
      </ul>
    </Show>
    <button type="button" onClick={props.reload}>
      Reload
    </button>
  </main>
))
