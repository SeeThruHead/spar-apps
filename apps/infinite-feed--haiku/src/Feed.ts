import { Effect, Stream, pipe } from "effect"
import { Events, Reactive, Router, View } from "spar"
import type { Post } from "./domain.ts"
import { FeedStore } from "./FeedStore.ts"
import { FeedView, MoreButtonView, PostRowView } from "./FeedView.tsx"
import { PostsQuery } from "./queries.ts"
import { postRoute } from "./routes.ts"

const atEnd = (): boolean =>
  window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1

export const FeedPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* FeedStore
    const router = yield* Router.Router
    const page = yield* PostsQuery.ask(store.select.wanted)

    const moreIfAtEnd = Effect.gen(function* () {
      const open = yield* store.select.canLoadMore.get

      if (open && atEnd()) {
        yield* store.commands.moreAsked()
      }
    })

    yield* Effect.forkScoped(
      Stream.runForEach(page.value.changes, (found) =>
        found === null
          ? Effect.void
          : store.commands.pageArrived(found).pipe(Effect.andThen(moreIfAtEnd)),
      ),
    )

    yield* Events.onWindow("scroll", () => moreIfAtEnd)
    yield* Events.onWindow("resize", () => moreIfAtEnd)

    return {
      count: Reactive.map(store.select.count, (total) => `${total} posts loaded`),
      loading: Reactive.map(store.select.waiting, (waiting) => (waiting ? "Loading posts…" : "")),
      done: Reactive.map(store.select.done, (finished) => (finished ? "No more posts" : "")),
      rows: yield* pipe(
        store.select.posts,
        Reactive.mapBy(
          (post: Post) => String(post.id),
          PostRowView,
          (item, id) => ({
            title: Reactive.map(item, (now) => now.title),
            body: Reactive.map(item, (now) => now.body),
            link: router.link(postRoute, { id }),
          }),
        ),
      ),
      more: yield* pipe(
        Reactive.map(store.select.done, (finished) => !finished),
        Reactive.when(MoreButtonView, {
          waiting: store.select.waiting,
          onMore: store.commands.moreAsked(),
        }),
      ),
    }
  }),
)(FeedView)
