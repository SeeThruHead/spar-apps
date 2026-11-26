import { Option } from "effect"
import { AsyncResult } from "effect/reactivity"
import { For, Reactive, Show, compose, withHandlers, withQuery, withStore } from "spar"
import { ArticleCard } from "./ArticleCard.tsx"
import { ArticlesQuery } from "./ArticleQueries.ts"
import { CallsStore } from "./CallsStore.ts"

export const FeedPage = compose(
  withQuery("articles", ArticlesQuery, () => undefined),
  withStore(CallsStore, (calls) => ({ answered: calls.select.answered })),
  withHandlers((props) => ({
    rows: Reactive.map(props.articles.result, (result) =>
      Option.getOrElse(AsyncResult.value(result), () => []),
    ),
    loading: Reactive.map(props.articles.result, (result) =>
      AsyncResult.match(result, {
        onInitial: () => true,
        onFailure: () => false,
        onSuccess: ({ waiting }) => waiting,
      }),
    ),
    loaded: Reactive.map(props.articles.result, (result) =>
      AsyncResult.match(result, {
        onInitial: () => false,
        onFailure: () => false,
        onSuccess: ({ waiting }) => !waiting,
      }),
    ),
  })),
)((props) => (
  <main class="feed">
    <h1>Articles</h1>
    <p role="status" aria-label="Server calls">
      {props.answered}
    </p>
    <p>
      <button type="button" class="reload" onClick={props.articles.refetch}>
        Reload
      </button>
    </p>
    <Show when={props.loading}>
      <p role="status" aria-label="Loading articles">
        Loading articles
      </p>
    </Show>
    <Show when={props.loaded}>
      <ul aria-label="Articles">
        <For each={props.rows} by={(article) => String(article.id)}>
          {(article) => (
            <li>
              <ArticleCard article={article} />
            </li>
          )}
        </For>
      </ul>
    </Show>
  </main>
))
