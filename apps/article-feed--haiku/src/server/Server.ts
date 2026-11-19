import { Context, Effect, Layer, SubscriptionRef } from "effect"
import type { Article, Author } from "../model.ts"

const articles: ReadonlyArray<Article> = [
  { id: 1, title: "Typed routes", authorId: "ada" },
  { id: 2, title: "Queries without waterfalls", authorId: "grace" },
  { id: 3, title: "A store is a state machine", authorId: "ada" },
  { id: 4, title: "Forms that validate", authorId: "alan" },
  { id: 5, title: "One trace per click", authorId: "grace" },
  { id: 6, title: "Server rendering", authorId: "ada" },
  { id: 7, title: "The outbox", authorId: "alan" },
  { id: 8, title: "Keyed lists", authorId: "grace" },
]

const names: Readonly<Partial<Record<string, string>>> = {
  ada: "Ada Lovelace",
  grace: "Grace Hopper",
  alan: "Alan Turing",
}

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

      const answer = <A>(value: A): Effect.Effect<A> =>
        Effect.as(
          Effect.andThen(
            Effect.sleep("200 millis"),
            SubscriptionRef.update(calls, (count) => count + 1),
          ),
          value,
        )

      return Server.of({
        articles: answer(articles),
        author: (authorId) => answer({ name: names[authorId] ?? "Unknown author" }),
        calls,
      })
    }),
  )
}
