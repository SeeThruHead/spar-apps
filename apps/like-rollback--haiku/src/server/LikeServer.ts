import { Context, Effect, Layer, Ref } from "effect"
import { catalog } from "../photos.ts"

export type LikeAnswer =
  | { readonly ok: true; readonly likes: number }
  | { readonly ok: false; readonly reason: string }

type Stock = {
  readonly calls: number
  readonly likes: ReadonlyArray<{ readonly id: number; readonly likes: number }>
}

const answer = (stock: Stock, photoId: number): readonly [LikeAnswer, Stock] => {
  const calls = stock.calls + 1
  if (calls % 4 === 0) return [{ ok: false, reason: "Try again later" }, { ...stock, calls }]
  const likes = stock.likes.map((photo) =>
    photo.id === photoId ? { ...photo, likes: photo.likes + 1 } : photo,
  )
  const now = likes.find((photo) => photo.id === photoId)
  return [{ ok: true, likes: now?.likes ?? 0 }, { calls, likes }]
}

export class LikeServer extends Context.Service<
  LikeServer,
  { readonly like: (photoId: number) => Effect.Effect<LikeAnswer> }
>()("photo-grid/LikeServer") {
  static readonly layer = Layer.effect(
    LikeServer,
    Effect.gen(function* () {
      const stock = yield* Ref.make<Stock>({
        calls: 0,
        likes: catalog.map((photo) => ({ id: photo.id, likes: photo.likes })),
      })

      const like = Effect.fn("LikeServer.like")(function* (photoId: number) {
        const result = yield* Ref.modify(stock, (current) => answer(current, photoId))
        yield* Effect.sleep("400 millis")

        return result
      })

      return LikeServer.of({ like })
    }),
  )
}
