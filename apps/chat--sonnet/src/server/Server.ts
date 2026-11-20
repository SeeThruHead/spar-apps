import { Context, Effect, Layer, Ref, Schema } from "effect"

export class SendFailed extends Schema.TaggedError<SendFailed, { readonly brand: unique symbol }>()(
  "SendFailed",
  {},
) {}

export const Incoming = Schema.Struct({ author: Schema.String, text: Schema.String })

export type Incoming = typeof Incoming.Type

const fallback: Incoming = { author: "Tomas", text: "Has anyone seen the release notes?" }

const script: ReadonlyArray<Incoming> = [
  fallback,
  { author: "Mira", text: "They are in the shared folder." },
  { author: "Priya", text: "Thanks, found them." },
  { author: "Tomas", text: "Lunch at noon?" },
]

const pick = (index: number): Incoming => script[index % script.length] ?? fallback

export class Server extends Context.Service<
  Server,
  {
    readonly send: (text: string) => Effect.Effect<void, SendFailed>
    readonly incoming: Effect.Effect<Incoming>
  }
>()("chat/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)
      const pushed = yield* Ref.make(0)

      const send = Effect.fn("Server.send")(function* (_text: string) {
        const call = yield* Ref.updateAndGet(calls, (count) => count + 1)

        yield* Effect.sleep("500 millis")

        if (call % 3 === 0) return yield* new SendFailed()
      })

      const incoming = Effect.gen(function* () {
        yield* Effect.sleep("2000 millis")

        const index = yield* Ref.getAndUpdate(pushed, (count) => count + 1)

        return pick(index)
      })

      return Server.of({ send, incoming })
    }),
  )
}
