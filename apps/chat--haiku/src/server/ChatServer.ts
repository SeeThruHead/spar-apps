import { Context, Effect, Layer, Ref } from "effect"

export type Incoming = {
  readonly id: string
  readonly author: string
  readonly text: string
}

const pushed: ReadonlyArray<{ readonly author: string; readonly text: string }> = [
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
>()("chat/ChatServer") {
  static readonly layer = Layer.effect(
    ChatServer,
    Effect.gen(function* () {
      const sends = yield* Ref.make(0)
      const pushes = yield* Ref.make(0)

      const send = Effect.fn("ChatServer.send")(function* (_text: string) {
        const call = yield* Ref.updateAndGet(sends, (count) => count + 1)

        yield* Effect.sleep("500 millis")

        return call % 3 !== 0
      })

      const incoming = Effect.gen(function* () {
        yield* Effect.sleep("2000 millis")

        const count = yield* Ref.updateAndGet(pushes, (n) => n + 1)
        const next = pushed[(count - 1) % pushed.length]

        return { id: crypto.randomUUID(), author: next?.author ?? "", text: next?.text ?? "" }
      })

      return ChatServer.of({ send, incoming })
    }),
  )
}
