import { Context, Effect, Layer, Ref, Schema } from "effect"

export class SendFailed extends Schema.TaggedError<SendFailed, { readonly brand: unique symbol }>()(
  "SendFailed",
  { call: Schema.Int },
) {}

export type Incoming = { readonly id: string; readonly author: string; readonly text: string }

const pushes: ReadonlyArray<{ readonly author: string; readonly text: string }> = [
  { author: "Tomas", text: "Has anyone seen the release notes?" },
  { author: "Mira", text: "They are in the shared folder." },
  { author: "Priya", text: "Thanks, found them." },
  { author: "Tomas", text: "Lunch at noon?" },
]

export class ChatServer extends Context.Service<
  ChatServer,
  {
    readonly send: (text: string) => Effect.Effect<void, SendFailed>
    readonly nextIncoming: Effect.Effect<Incoming>
  }
>()("chat/ChatServer") {
  static readonly layer = Layer.effect(
    ChatServer,
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)
      const pushed = yield* Ref.make(0)

      const send = Effect.fn("ChatServer.send")(function* (text: string) {
        const call = yield* Ref.updateAndGet(calls, (count) => count + 1)

        yield* Effect.annotateCurrentSpan("chat.text", text)
        yield* Effect.sleep("500 millis")
        if (call % 3 === 0) return yield* new SendFailed({ call })
      })

      const nextIncoming = Effect.gen(function* () {
        yield* Effect.sleep("2 seconds")

        const count = yield* Ref.updateAndGet(pushed, (n) => n + 1)
        const next = pushes[(count - 1) % pushes.length]

        return {
          id: `push-${Date.now()}-${count}`,
          author: next?.author ?? "Mira",
          text: next?.text ?? "",
        }
      })

      return ChatServer.of({ send, nextIncoming })
    }),
  )
}
