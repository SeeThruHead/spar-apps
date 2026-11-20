import { Effect } from "effect"
import { For, Reactive, Show, compose, withHandlers, withQuery } from "spar"
import { ArticlesQuery } from "./Articles.ts"
import { ArticleCard } from "./ArticleCard.tsx"
import { Server } from "./server/Server.ts"

const withCalls = Effect.fnUntraced(function* () {
  const server = yield* Server

  return { calls: Reactive.fromSubscriptionRef(server.calls) }
})

export const Root = compose(
  withQuery("articles", ArticlesQuery, () => undefined),
  withCalls,
  withHandlers((props) => ({
    articles: Reactive.map(props.articles.value, (loaded) => loaded ?? []),
    loading: Reactive.map(
      props.articles.status,
      (status) => status === "loading" || status === "waiting",
    ),
    loaded: Reactive.map(props.articles.status, (status) => status === "loaded"),
    onReload: props.articles.refetch,
  })),
)((props) => (
  <main class="feed">
    <h1>Articles</h1>
    <Show when={props.loading}>
      <p role="status" aria-label="Loading articles">
        Loading articles
      </p>
    </Show>
    <Show when={props.loaded}>
      <ul class="articles" aria-label="Articles">
        <For each={props.articles} by={(article) => String(article.id)}>
          {(article) => (
            <li>
              <ArticleCard article={article} />
            </li>
          )}
        </For>
      </ul>
    </Show>
    <p>
      Server calls <output aria-label="Server calls">{props.calls}</output>
    </p>
    <button type="button" onClick={props.onReload}>
      Reload
    </button>
  </main>
))
