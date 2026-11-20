import { Effect } from "effect"
import { Reactive, Show, compose } from "spar"
import { ArticleList } from "./ArticleList.tsx"
import { ArticlesQuery } from "./queries.ts"

const withFeed = Effect.fnUntraced(function* () {
  const articles = yield* ArticlesQuery.ask()
  const state = yield* Reactive.zip(articles.loading, articles.value)
  const loading = Reactive.map(state, ([busy, value]) => busy || value === null)

  return {
    loading,
    ready: Reactive.map(loading, (busy) => !busy),
    list: Reactive.map(articles.value, (value) => value ?? []),
    onReload: articles.refetch,
  }
})

export const FeedPage = compose(withFeed)((props) => (
  <section>
    <Show when={props.loading}>
      <p role="status">Loading articles</p>
    </Show>
    <Show when={props.ready}>
      <ArticleList articles={props.list} />
    </Show>
    <button type="button" onClick={props.onReload}>
      Reload
    </button>
  </section>
))
