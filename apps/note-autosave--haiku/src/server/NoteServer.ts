import { Context, Effect, Layer, Ref } from "effect"
import type { Saved } from "../api.ts"

export class NoteServer extends Context.Service<
  NoteServer,
  {
    readonly save: (text: string) => Effect.Effect<Saved>
  }
>()("note/NoteServer") {
  static readonly layer = Layer.effect(
    NoteServer,
    Effect.gen(function* () {
      const copy = yield* Ref.make<Saved>({ text: "", version: 0 })

      const save = Effect.fn("NoteServer.save")(function* (text: string) {
        yield* Effect.sleep("700 millis")

        return yield* Ref.updateAndGet(copy, (current) => ({
          text,
          version: current.version + 1,
        }))
      })

      return NoteServer.of({ save })
    }),
  )
}
