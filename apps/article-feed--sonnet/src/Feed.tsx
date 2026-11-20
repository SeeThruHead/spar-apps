import { Effect, Schema } from "effect"
import { For, Props, Reactive, Show, compose, withHandlers, withProps, withQuery } from "spar"
import { Article } from "./api.ts"
import { ArticlesQuery, AuthorQuery } from "./Queries.ts"
import { Server } from "./server/Server.ts"

const Card = compose(
  withProps({ article: Props.Reactive(Article) }),
  withQuery("author", AuthorQuery, (props) => Reactive.map(props.article, (now) => now.authorId)),
)((props) => (
  <li>
    <article aria-label={Reactive.map(props.article, (now) => now.title)}>
      <h2>{Reactive.map(props.article, (now) => now.title)}</h2>
      <p>{Reactive.map(props.author.value, (found) => (found ? `By ${found.name}` : "By ..."))}</p>
    </article>
  </li>
))

const ArticleList = compose(withProps({ articles: Props.Reactive(Schema.Array(Article)) }))(
  (props) => (
    <ul aria-label="Articles">
      <For each={props.articles} by={(article) => String(article.id)}>
        {(article) => <Card article={article} />}
      </For>
    </ul>
  ),
)

const withCalls = Effect.fnUntraced(function* () {
  const server = yield* Effect.service(Server)

  return { calls: Reactive.map(server.calls, (count) => String(count)) }
})

export const Feed = compose(
  withQuery("articles", ArticlesQuery, () => undefined),
  withCalls,
  withHandlers((props) => ({
    loading: Reactive.map(props.articles.status, (status) => status !== "loaded"),
    ready: Reactive.map(props.articles.status, (status) => status === "loaded"),
    rows: Reactive.map(props.articles.value, (loaded) => loaded ?? []),
  })),
)((props) => (
  <main>
    <h1>Articles</h1>
    <p>
      <output aria-label="Server calls">{props.calls}</output>
    </p>
    <button type="button" onClick={props.articles.refetch}>
      Reload
    </button>
    <Show when={props.loading}>
      <p role="status">Loading articles</p>
    </Show>
    <Show when={props.ready}>
      <ArticleList articles={props.rows} />
    </Show>
  </main>
))
