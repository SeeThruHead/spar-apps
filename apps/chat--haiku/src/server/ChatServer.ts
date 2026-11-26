import { Context, Effect, Layer, Ref, Stream } from "effect"

export type Incoming = { readonly author: string; readonly text: string }

const script: ReadonlyArray<Incoming> = [
  { author: "Tomas", text: "Has anyone seen the release notes?" },
  { author: "Mira", text: "They are in the shared folder." },
  { author: "Priya", text: "Thanks, found them." },
  { author: "Tomas", text: "Lunch at noon?" },
]

export class ChatServer extends Context.Service<
  ChatServer,
  {
    readonly send: (text: string) => Effect.Effect<boolean>
    readonly incoming: Stream.Stream<Incoming>
  }
>()("chat-room/ChatServer") {
  static readonly layer = Layer.effect(
    ChatServer,
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)

      const send = Effect.fn("ChatServer.send")(function* (text: string) {
        const attempt = yield* Ref.updateAndGet(calls, (count) => count + 1)

        yield* Effect.annotateCurrentSpan({ "chat.text": text })
        yield* Effect.sleep("500 millis")

        return attempt % 3 !== 0
      })

      const incoming = Stream.forever(
        Stream.fromIterable(script).pipe(
          Stream.mapEffect((message) => Effect.as(Effect.sleep("2 seconds"), message)),
        ),
      )

      return ChatServer.of({ send, incoming })
    }),
  )
}
