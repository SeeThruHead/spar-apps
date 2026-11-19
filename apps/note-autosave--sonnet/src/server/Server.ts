import { Context, Effect, Layer, Ref } from "effect"
import type { Note } from "../api.ts"

export class Server extends Context.Service<
  Server,
  {
    readonly save: (text: string) => Effect.Effect<Note>
  }
>()("note/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const held = yield* Ref.make<Note>({ text: "", version: 0 })

      const save = Effect.fn("Server.save")(function* (text: string) {
        yield* Effect.sleep("700 millis")

        return yield* Ref.updateAndGet(held, (note): Note => ({ text, version: note.version + 1 }))
      })

      return Server.of({ save })
    }),
  )
}
