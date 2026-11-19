import { Context, Effect, Layer, SubscriptionRef } from "effect"
import { articles, authorNames } from "../api.ts"
import type { Article, Author } from "../api.ts"

export class Server extends Context.Service<
  Server,
  {
    readonly articles: Effect.Effect<ReadonlyArray<Article>>
    readonly author: (authorId: string) => Effect.Effect<Author>
    readonly calls: SubscriptionRef.SubscriptionRef<number>
  }
>()("feed/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const calls = yield* SubscriptionRef.make(0)

      const listArticles = Effect.gen(function* () {
        yield* Effect.sleep("200 millis")
        yield* SubscriptionRef.update(calls, (count) => count + 1)

        return articles
      })

      const findAuthor = Effect.fnUntraced(function* (authorId: string) {
        yield* Effect.sleep("200 millis")
        yield* SubscriptionRef.update(calls, (count) => count + 1)

        return { name: authorNames[authorId] ?? authorId }
      })

      return Server.of({ articles: listArticles, author: findAuthor, calls })
    }),
  )
}
