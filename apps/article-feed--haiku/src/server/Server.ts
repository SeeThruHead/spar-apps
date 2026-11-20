import { Context, Effect, Layer, SubscriptionRef } from "effect"
import type { Article, Author } from "../Article.ts"

const articleList: ReadonlyArray<Article> = [
  { id: 1, title: "Typed routes", authorId: "ada" },
  { id: 2, title: "Queries without waterfalls", authorId: "grace" },
  { id: 3, title: "A store is a state machine", authorId: "ada" },
  { id: 4, title: "Forms that validate", authorId: "alan" },
  { id: 5, title: "One trace per click", authorId: "grace" },
  { id: 6, title: "Server rendering", authorId: "ada" },
  { id: 7, title: "The outbox", authorId: "alan" },
  { id: 8, title: "Keyed lists", authorId: "grace" },
]

const authorNames: ReadonlyArray<readonly [string, string]> = [
  ["ada", "Ada Lovelace"],
  ["grace", "Grace Hopper"],
  ["alan", "Alan Turing"],
]

const nameOf = (authorId: string): string =>
  authorNames.find(([known]) => known === authorId)?.[1] ?? ""

export class Server extends Context.Service<
  Server,
  {
    readonly articles: Effect.Effect<ReadonlyArray<Article>>
    readonly author: (authorId: string) => Effect.Effect<Author>
    readonly count: SubscriptionRef.SubscriptionRef<number>
  }
>()("articles/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const count = yield* SubscriptionRef.make(0)

      const answer = <A>(value: A): Effect.Effect<A> =>
        Effect.sleep("200 millis").pipe(
          Effect.andThen(
            Effect.flatMap(SubscriptionRef.get(count), (now) => SubscriptionRef.set(count, now + 1)),
          ),
          Effect.as(value),
        )

      return Server.of({
        articles: answer(articleList),
        author: (authorId) => answer({ name: nameOf(authorId) }),
        count,
      })
    }),
  )
}
