import { Context, Effect, Layer } from "effect"

export type MoveAnswer =
  | { readonly ok: true }
  | { readonly ok: false; readonly lockedBy: string }

const answerTo = (card: string): MoveAnswer =>
  card === "Review design" ? { ok: false, lockedBy: "Sam" } : { ok: true }

export class Server extends Context.Service<
  Server,
  { readonly move: (card: string) => Effect.Effect<MoveAnswer> }
>()("kanban/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      move: (card) => Effect.as(Effect.sleep("400 millis"), answerTo(card)),
    }),
  )
}
