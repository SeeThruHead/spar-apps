import { Context, Effect, Layer, Ref } from "effect"

export type LikeResult =
  | { readonly ok: true; readonly likes: number }
  | { readonly ok: false; readonly reason: string }

const accepted = (likes: number): LikeResult => ({ ok: true, likes })

const refused = (reason: string): LikeResult => ({ ok: false, reason })

const startingLikes: Readonly<Record<string, number>> = {
  "1": 12,
  "2": 30,
  "3": 7,
  "4": 0,
  "5": 19,
  "6": 41,
}

export class Server extends Context.Service<
  Server,
  {
    readonly like: (photoId: string) => Effect.Effect<LikeResult>
  }
>()("photos/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)
      const counts = yield* Ref.make(startingLikes)

      const like = Effect.fn("Server.like")(function* (photoId: string) {
        const call = yield* Ref.updateAndGet(calls, (count) => count + 1)

        yield* Effect.sleep("400 millis")

        if (call % 4 === 0) return refused("Try again later")

        const next = yield* Ref.updateAndGet(counts, (all) => ({
          ...all,
          [photoId]: (all[photoId] ?? 0) + 1,
        }))

        return accepted(next[photoId] ?? 0)
      })

      return Server.of({ like })
    }),
  )
}
