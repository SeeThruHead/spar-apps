import { Effect, Stream } from "effect"
import { Events, For, Reactive, Router, Show, compose, withEffect, withStore } from "spar"
import { FeedStore } from "./FeedStore.ts"
import { postRoute } from "./routes.ts"

const atEnd = (): boolean =>
  window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 100

const loadIfAtEnd = <A, E, R>(canLoad: Reactive.Reactive<boolean>, load: Effect.Effect<A, E, R>) =>
  Effect.flatMap(canLoad.get, (ok) => (ok && atEnd() ? load : Effect.void))

const restoreScroll = (y: number) =>
  Effect.andThen(Effect.sleep("16 millis"), Effect.sync(() => window.scrollTo(0, y)))

export const FeedPage = compose(
  withStore(FeedStore, (feed) => ({
    posts: feed.select.posts,
    count: Reactive.map(feed.select.posts, (all) => `${all.length} posts loaded`),
    loading: feed.select.loading,
    hasMore: feed.select.hasMore,
    canLoad: feed.select.canLoad,
    scrollY: feed.select.scrollY,
    onLoad: feed.commands.loadRequested(),
    onScrolled: (y: number) => feed.commands.scrolled(y),
  })),
  withStore(Router.Router, (router) => ({
    open: (id: string) => router.link(postRoute, { id }),
  })),
  withEffect((props) =>
    Effect.gen(function* () {
      yield* Events.onWindow("scroll", () =>
        Effect.andThen(
          props.onScrolled(window.scrollY),
          loadIfAtEnd(props.canLoad, props.onLoad),
        ),
      )
      yield* Events.onWindow("resize", () => loadIfAtEnd(props.canLoad, props.onLoad))
      yield* Effect.flatMap(props.scrollY.get, restoreScroll)
      yield* Stream.runForEach(props.posts.changes, () =>
        loadIfAtEnd(props.canLoad, props.onLoad),
      )
    }),
  ),
)((props) => (
  <section class="feed">
    <h1>Feed</h1>
    <p role="status" aria-label="Loaded posts">
      {props.count}
    </p>
    <ul aria-label="Posts">
      <For each={props.posts} by={(post) => String(post.id)}>
        {(post, id) => (
          <li class="post">
            <a href={props.open(id).href} onClick={props.open(id).onClick}>
              {Reactive.map(post, (now) => now.title)}
            </a>
            <p>{Reactive.map(post, (now) => now.body)}</p>
          </li>
        )}
      </For>
    </ul>
    <Show when={props.loading}>
      <p>Loading posts…</p>
    </Show>
    <Show when={props.hasMore}>
      <button type="button" disabled={props.loading} onClick={props.onLoad}>
        Load more
      </button>
    </Show>
    <Show when={Reactive.map(props.hasMore, (more) => !more)}>
      <p>No more posts</p>
    </Show>
  </section>
))
