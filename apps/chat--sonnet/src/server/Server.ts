import { Context, Effect, Layer, Ref, Schema } from "effect"
import type { Incoming } from "../domain.ts"

export class SendFailed extends Schema.TaggedError<SendFailed, { readonly brand: unique symbol }>()(
  "SendFailed",
  {},
) {
  override get message() {
    return "The server did not accept the message."
  }
}

const first: Incoming = { author: "Tomas", text: "Has anyone seen the release notes?" }

const incoming: ReadonlyArray<Incoming> = [
  first,
  { author: "Mira", text: "They are in the shared folder." },
  { author: "Priya", text: "Thanks, found them." },
  { author: "Tomas", text: "Lunch at noon?" },
]

const push = (
  onMessage: (message: Incoming) => Effect.Effect<void>,
  index: number,
): Effect.Effect<never> =>
  Effect.andThen(
    Effect.sleep("2000 millis"),
    Effect.andThen(
      onMessage(incoming.at(index % incoming.length) ?? first),
      Effect.suspend(() => push(onMessage, index + 1)),
    ),
  )

export class Server extends Context.Service<
  Server,
  {
    readonly send: (text: string) => Effect.Effect<void, SendFailed>
    readonly listen: (
      onMessage: (message: Incoming) => Effect.Effect<void>,
    ) => Effect.Effect<never>
  }
>()("chat/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)

      const send = Effect.fn("Server.send")(function* (text: string) {
        const call = yield* Ref.updateAndGet(calls, (count) => count + 1)

        yield* Effect.annotateCurrentSpan({ "message.text": text, "send.call": call })
        yield* Effect.sleep("500 millis")

        if (call % 3 === 0) return yield* new SendFailed()
      })

      return Server.of({
        send,
        listen: (onMessage) => push(onMessage, 0),
      })
    }),
  )
}
