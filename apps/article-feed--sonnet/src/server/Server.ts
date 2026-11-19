import { Context, Effect, Layer, SubscriptionRef } from "effect"
import { articles, authorNames } from "../api.ts"
import type { Article, Author } from "../api.ts"

export class Server extends Context.Service<
  Server,
  {
    readonly articles: () => Effect.Effect<ReadonlyArray<Article>>
    readonly author: (authorId: string) => Effect.Effect<Author>
    readonly calls: SubscriptionRef.SubscriptionRef<number>
  }
>()("feed/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const calls = yield* SubscriptionRef.make(0)

      const answer = <A>(value: A): Effect.Effect<A> =>
        Effect.gen(function* () {
          yield* Effect.sleep("200 millis")
          yield* SubscriptionRef.update(calls, (count) => count + 1)

          return value
        })

      return Server.of({
        articles: () => answer(articles),
        author: (authorId) => answer({ name: authorNames[authorId] ?? "Unknown" }),
        calls,
      })
    }),
  )
}
