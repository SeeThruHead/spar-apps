import { Context, Effect, Layer, Ref, Schema } from "effect"

export class SendFailed extends Schema.TaggedError<SendFailed, { readonly brand: unique symbol }>()(
  "SendFailed",
  {},
) {}

export type Incoming = { readonly author: string; readonly text: string }

const first: Incoming = { author: "Tomas", text: "Has anyone seen the release notes?" }

const script: ReadonlyArray<Incoming> = [
  first,
  { author: "Mira", text: "They are in the shared folder." },
  { author: "Priya", text: "Thanks, found them." },
  { author: "Tomas", text: "Lunch at noon?" },
]

const pick = (index: number): Incoming => script[index % script.length] ?? first

export class Server extends Context.Service<
  Server,
  {
    readonly send: (text: string) => Effect.Effect<void, SendFailed>
    readonly receive: Effect.Effect<Incoming>
  }
>()("chat/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)
      const arrivals = yield* Ref.make(0)

      const send = Effect.fn("Server.send")(function* (text: string) {
        const call = yield* Ref.updateAndGet(calls, (count) => count + 1)

        yield* Effect.annotateCurrentSpan({ "message.text": text })
        yield* Effect.sleep("500 millis")

        if (call % 3 === 0) return yield* new SendFailed()
      })

      const receive = Effect.andThen(
        Effect.sleep("2000 millis"),
        Effect.map(
          Ref.updateAndGet(arrivals, (count) => count + 1),
          (count) => pick(count - 1),
        ),
      )

      return Server.of({ send, receive })
    }),
  )
}
