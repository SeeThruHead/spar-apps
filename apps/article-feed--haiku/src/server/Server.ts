import { Context, Effect, Layer, SubscriptionRef } from "effect"
import { type Article, type Author, articles, authorOf } from "../data.ts"

export class Server extends Context.Service<
  Server,
  {
    readonly articles: Effect.Effect<ReadonlyArray<Article>>
    readonly author: (authorId: string) => Effect.Effect<Author>
    readonly calls: SubscriptionRef.SubscriptionRef<number>
  }
>()("article-feed/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const calls = yield* SubscriptionRef.make(0)

      const answered = <A>(value: A) =>
        Effect.sleep("200 millis").pipe(
          Effect.andThen(SubscriptionRef.update(calls, (count) => count + 1)),
          Effect.as(value),
        )

      return Server.of({
        articles: answered(articles),
        author: (authorId: string) => answered(authorOf(authorId)),
        calls,
      })
    }),
  )
}
