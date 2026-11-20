import { Effect, Stream } from "effect"
import { Events } from "spar"
import { FeedStore } from "./FeedStore.ts"

const nearEnd = (): boolean =>
  window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40

export const watchFeed = Effect.gen(function* () {
  const store = yield* FeedStore

  yield* Events.onWindow("scroll", () => (nearEnd() ? store.commands.nextRequested() : []))
  yield* Events.onWindow("resize", () => (nearEnd() ? store.commands.nextRequested() : []))

  const loaded = yield* store.select.posts.get

  yield* loaded.length === 0 ? store.commands.nextRequested() : Effect.void

  const settled = Stream.filter(Stream.drop(store.select.loading.changes, 1), (loading) => !loading)

  yield* Stream.runForEach(settled, () =>
    Effect.andThen(
      Effect.sleep("60 millis"),
      Effect.suspend(() => (nearEnd() ? store.commands.nextRequested() : Effect.void)),
    ),
  )
})
