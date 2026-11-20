import { Context, Effect, Layer, SubscriptionRef } from "effect"
import type { Article, Author } from "../domain.ts"

const all: ReadonlyArray<Article> = [
  { id: 1, title: "Typed routes", authorId: "ada" },
  { id: 2, title: "Queries without waterfalls", authorId: "grace" },
  { id: 3, title: "A store is a state machine", authorId: "ada" },
  { id: 4, title: "Forms that validate", authorId: "alan" },
  { id: 5, title: "One trace per click", authorId: "grace" },
  { id: 6, title: "Server rendering", authorId: "ada" },
  { id: 7, title: "The outbox", authorId: "alan" },
  { id: 8, title: "Keyed lists", authorId: "grace" },
]

const names: Record<string, string> = {
  ada: "Ada Lovelace",
  grace: "Grace Hopper",
  alan: "Alan Turing",
}

export class Server extends Context.Service<
  Server,
  {
    readonly calls: SubscriptionRef.SubscriptionRef<number>
    readonly articles: Effect.Effect<ReadonlyArray<Article>>
    readonly author: (authorId: string) => Effect.Effect<Author>
  }
>()("articles/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const calls = yield* SubscriptionRef.make(0)
      const counted = SubscriptionRef.update(calls, (count) => count + 1)

      return Server.of({
        calls,
        articles: Effect.as(Effect.andThen(Effect.sleep("200 millis"), counted), all),
        author: (authorId) =>
          Effect.as(Effect.andThen(Effect.sleep("200 millis"), counted), {
            name: names[authorId] ?? authorId,
          }),
      })
    }),
  )
}
