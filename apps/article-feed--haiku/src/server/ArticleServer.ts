import { Context, Effect, Layer, SubscriptionRef } from "effect"
import type { Article, Author } from "../model.ts"

const feed: ReadonlyArray<Article> = [
  { id: 1, title: "Typed routes", authorId: "ada" },
  { id: 2, title: "Queries without waterfalls", authorId: "grace" },
  { id: 3, title: "A store is a state machine", authorId: "ada" },
  { id: 4, title: "Forms that validate", authorId: "alan" },
  { id: 5, title: "One trace per click", authorId: "grace" },
  { id: 6, title: "Server rendering", authorId: "ada" },
  { id: 7, title: "The outbox", authorId: "alan" },
  { id: 8, title: "Keyed lists", authorId: "grace" },
]

const names: Record<string, string | undefined> = {
  ada: "Ada Lovelace",
  grace: "Grace Hopper",
  alan: "Alan Turing",
}

export class ArticleServer extends Context.Service<
  ArticleServer,
  {
    readonly answered: SubscriptionRef.SubscriptionRef<number>
    readonly articles: Effect.Effect<ReadonlyArray<Article>>
    readonly author: (authorId: string) => Effect.Effect<Author>
  }
>()("article-feed/ArticleServer") {
  static readonly layer = Layer.effect(
    ArticleServer,
    Effect.gen(function* () {
      const answered = yield* SubscriptionRef.make(0)

      const answering = <A>(value: A): Effect.Effect<A> =>
        Effect.as(
          SubscriptionRef.update(answered, (count) => count + 1),
          value,
        )

      return ArticleServer.of({
        answered,
        articles: Effect.flatMap(Effect.sleep("200 millis"), () => answering(feed)),
        author: (authorId) =>
          Effect.flatMap(Effect.sleep("200 millis"), () =>
            answering({ name: names[authorId] ?? "Unknown author" }),
          ),
      })
    }),
  )
}
