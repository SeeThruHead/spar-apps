import { Context, Effect, Layer } from "effect"

export type Answer = { readonly ok: boolean; readonly lockedBy?: string }

const lockedCard = "Review design"

const answerFor = (card: string): Answer =>
  card === lockedCard ? { ok: false, lockedBy: "Sam" } : { ok: true }

export class Server extends Context.Service<
  Server,
  {
    readonly move: (card: string, to: string) => Effect.Effect<Answer>
  }
>()("kanban/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      move: (card, _to) => Effect.as(Effect.sleep("400 millis"), answerFor(card)),
    }),
  )
}
