import { Effect } from "effect"
import { For, Props, Reactive, Show, compose, withHandlers, withProps, withQuery } from "spar"
import { Article } from "./Article.ts"
import { ArticlesQuery, AuthorQuery } from "./Queries.ts"
import { Server } from "./server/Server.ts"

const ArticleCard = compose(
  withProps({ article: Props.Reactive(Article) }),
  withQuery("author", AuthorQuery, (props) => Reactive.map(props.article, (now) => now.authorId)),
  withHandlers((props) => ({
    title: Reactive.map(props.article, (now) => now.title),
    byline: Reactive.map(props.author.value, (found) => `By ${found?.name ?? "..."}`),
  })),
)((props) => (
  <li>
    <article aria-label={props.title}>
      <h2>{props.title}</h2>
      <p>{props.byline}</p>
    </article>
  </li>
))

const withCalls = () =>
  Effect.map(Effect.service(Server), (server) => ({
    calls: Reactive.fromSubscriptionRef(server.count),
  }))

export const Feed = compose(
  withQuery("articles", ArticlesQuery, () => undefined),
  withCalls,
  withHandlers((props) => ({
    rows: Reactive.map(props.articles.value, (loaded) => loaded ?? []),
    listed: Reactive.map(props.articles.loading, (now) => !now),
    onReload: props.articles.refetch,
  })),
)((props) => (
  <main>
    <h1>Articles</h1>
    <p>
      <output aria-label="Server calls">{props.calls}</output>
    </p>
    <p>
      <button type="button" onClick={props.onReload}>
        Reload
      </button>
    </p>
    <Show when={props.articles.loading}>
      <p role="status" aria-label="Loading articles">
        Loading articles
      </p>
    </Show>
    <Show when={props.listed}>
      <ul aria-label="Articles">
        <For each={props.rows} by={(article) => String(article.id)}>
          {(article) => <ArticleCard article={article} />}
        </For>
      </ul>
    </Show>
  </main>
))
