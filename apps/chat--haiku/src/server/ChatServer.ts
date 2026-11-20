import { Context, Effect, Layer, Ref } from "effect"
import { Incoming, SendFailed } from "../api.ts"

const first: Incoming = { author: "Tomas", text: "Has anyone seen the release notes?" }
const second: Incoming = { author: "Mira", text: "They are in the shared folder." }
const third: Incoming = { author: "Priya", text: "Thanks, found them." }
const fourth: Incoming = { author: "Tomas", text: "Lunch at noon?" }

// Push number 1 is the first message, and after the fourth the order starts again.
const pushedAt = (push: number): Incoming =>
  push % 4 === 1 ? first : push % 4 === 2 ? second : push % 4 === 3 ? third : fourth

export class ChatServer extends Context.Service<
  ChatServer,
  {
    readonly send: (text: string) => Effect.Effect<void, SendFailed>
    readonly incoming: Effect.Effect<Incoming>
  }
>()("chat/ChatServer") {
  static readonly layer = Layer.effect(
    ChatServer,
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)
      const pushes = yield* Ref.make(0)

      // Calls 1, 2, 3, ... ; every third call fails.
      const send = Effect.fn("ChatServer.send")(function* (_text: string) {
        const call = yield* Ref.updateAndGet(calls, (count) => count + 1)

        yield* Effect.sleep("500 millis")

        if (call % 3 === 0) return yield* new SendFailed()
      })

      // Each push arrives 2 seconds after the previous one, the first 2 seconds after the page loads.
      const incoming = Effect.andThen(
        Effect.sleep("2 seconds"),
        Effect.map(Ref.updateAndGet(pushes, (count) => count + 1), pushedAt),
      )

      return ChatServer.of({ send, incoming })
    }),
  )
}
