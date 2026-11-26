import { Context, Effect, Layer, Ref, Schema, Stream } from "effect"
import type { Incoming } from "../ChatStore.ts"

export class SendFailed extends Schema.TaggedError<SendFailed, { readonly brand: unique symbol }>()(
  "SendFailed",
  {},
) {}

const pushed: ReadonlyArray<Incoming> = [
  { author: "Tomas", text: "Has anyone seen the release notes?" },
  { author: "Mira", text: "They are in the shared folder." },
  { author: "Priya", text: "Thanks, found them." },
  { author: "Tomas", text: "Lunch at noon?" },
]

export class ChatServer extends Context.Service<
  ChatServer,
  {
    readonly send: (text: string) => Effect.Effect<void, SendFailed>
    readonly incoming: Stream.Stream<Incoming>
  }
>()("chat-room/ChatServer") {
  static readonly layer = Layer.effect(
    ChatServer,
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)

      const send = Effect.fn("ChatServer.send")(function* (_text: string) {
        const call = yield* Ref.updateAndGet(calls, (count) => count + 1)

        yield* Effect.sleep("500 millis")

        if (call % 3 === 0) return yield* new SendFailed()
      })

      const incoming = Stream.forever(
        Stream.fromIterable(pushed).pipe(
          Stream.mapEffect((message) => Effect.as(Effect.sleep("2 seconds"), message)),
        ),
      )

      return ChatServer.of({ send, incoming })
    }),
  )
}
