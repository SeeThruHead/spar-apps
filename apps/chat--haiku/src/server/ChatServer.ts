import { Context, Effect, Layer, Ref, Schema } from "effect"

export const Incoming = Schema.Struct({ author: Schema.String, text: Schema.String })

export type Incoming = typeof Incoming.Type

const pushed: ReadonlyArray<Incoming> = [
  { author: "Tomas", text: "Has anyone seen the release notes?" },
  { author: "Mira", text: "They are in the shared folder." },
  { author: "Priya", text: "Thanks, found them." },
  { author: "Tomas", text: "Lunch at noon?" },
]

export class ChatServer extends Context.Service<
  ChatServer,
  {
    readonly send: (text: string) => Effect.Effect<boolean>
    readonly incoming: Effect.Effect<Incoming>
  }
>()("chat-room/ChatServer") {
  static readonly layer = Layer.effect(
    ChatServer,
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)
      const pushes = yield* Ref.make(0)

      const send = Effect.fn("ChatServer.send")(function* (_text: string) {
        const call = yield* Ref.updateAndGet(calls, (count) => count + 1)

        yield* Effect.sleep("500 millis")

        return call % 3 !== 0
      })

      const incoming = Effect.gen(function* () {
        yield* Effect.sleep("2 seconds")

        const turn = yield* Ref.updateAndGet(pushes, (count) => count + 1)

        return yield* Effect.orDie(Effect.fromNullishOr(pushed[(turn - 1) % pushed.length]))
      })

      return ChatServer.of({ send, incoming })
    }),
  )
}
