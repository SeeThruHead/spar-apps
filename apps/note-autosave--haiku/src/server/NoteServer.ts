import { Context, Effect, Layer, Ref } from "effect"

export class NoteServer extends Context.Service<
  NoteServer,
  {
    readonly save: (text: string) => Effect.Effect<{ readonly text: string; readonly version: number }>
  }
>()("notes/NoteServer") {
  static readonly layer = Layer.effect(
    NoteServer,
    Effect.gen(function* () {
      const note = yield* Ref.make({ text: "", version: 0 })

      const save = Effect.fn("NoteServer.save")(function* (text: string) {
        yield* Effect.sleep("700 millis")

        return yield* Ref.updateAndGet(note, (current) => ({
          text,
          version: current.version + 1,
        }))
      })

      return NoteServer.of({ save })
    }),
  )
}
