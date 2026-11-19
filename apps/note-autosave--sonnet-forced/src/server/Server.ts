import { Context, Effect, Layer, Ref, Schema } from "effect"

export const SavedNote = Schema.Struct({ text: Schema.String, version: Schema.Int })

export type SavedNote = typeof SavedNote.Type

export class Server extends Context.Service<
  Server,
  {
    readonly save: (text: string) => Effect.Effect<SavedNote>
  }
>()("note/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const held = yield* Ref.make<SavedNote>({ text: "", version: 0 })

      const save = Effect.fn("Server.save")(function* (text: string) {
        yield* Effect.sleep("700 millis")

        return yield* Ref.updateAndGet(held, (now): SavedNote => ({
          text,
          version: now.version + 1,
        }))
      })

      return Server.of({ save })
    }),
  )
}
