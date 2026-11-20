import { Effect, Schedule, pipe } from "effect"
import { Events, Reactive, Router, View } from "spar"
import type { Post } from "./api.ts"
import { FeedStore } from "./FeedStore.ts"
import {
  FeedView,
  LoadMoreView,
  LoadingPostsView,
  NoMorePostsView,
  PostRowView,
} from "./FeedView.tsx"
import { postRoute } from "./routes.ts"

const endInView = (): boolean => {
  const end = document.getElementById("feed-end")
  if (end === null) return false

  const box = end.getBoundingClientRect()

  return box.top < window.innerHeight && box.bottom > 0
}

const restoreScroll = (scrollY: number): Effect.Effect<void> =>
  scrollY > 0
    ? Effect.asVoid(
        Effect.repeat(
          Effect.sync(() => window.scrollTo(0, scrollY)),
          Schedule.upTo(Schedule.spaced("100 millis"), { times: 3 }),
        ),
      )
    : Effect.void

export const Feed = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* FeedStore
    const router = yield* Router.Router
    const startY = yield* store.select.scrollY.get
    const loaded = yield* store.select.count.get

    yield* Events.onWindow("scroll", () => store.commands.scrolled(window.scrollY))
    yield* Events.onWindow("scroll", () => (endInView() ? store.commands.loadRequested() : []))
    yield* Events.onWindow("resize", () => (endInView() ? store.commands.loadRequested() : []))
    yield* Effect.forkScoped(restoreScroll(startY))

    if (loaded === 0) yield* store.commands.loadRequested()

    return {
      count: Reactive.map(store.select.count, (count) => `${count} posts loaded`),
      rows: yield* pipe(
        store.select.posts,
        Reactive.mapBy(
          (post: Post) => String(post.id),
          PostRowView,
          (post, id) => ({
            title: Reactive.map(post, (now) => now.title),
            body: Reactive.map(post, (now) => now.body),
            link: router.link(postRoute, { id }),
          }),
        ),
      ),
      loadingText: yield* pipe(store.select.loading, Reactive.when(LoadingPostsView, {})),
      loadMore: yield* pipe(
        store.select.more,
        Reactive.when(LoadMoreView, {
          disabled: store.select.loading,
          onMore: store.commands.loadRequested(),
        }),
      ),
      noMore: yield* pipe(store.select.done, Reactive.when(NoMorePostsView, {})),
    }
  }),
)(FeedView)
