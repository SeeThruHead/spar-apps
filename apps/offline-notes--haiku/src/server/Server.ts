import { Context, Effect, Layer, Schema } from "effect"
import { ServerStore } from "./ServerStore.ts"

export class ServerUnreachable extends Schema.TaggedError<
  ServerUnreachable,
  { readonly brand: unique symbol }
>()("ServerUnreachable", {}) {
  override get message() {
    return "The server did not answer."
  }
}

export class Server extends Context.Service<
  Server,
  {
    readonly saveNote: (input: {
      readonly id: string
      readonly title: string
      readonly body: string
      readonly idempotencyKey: string
    }) => Effect.Effect<void, ServerUnreachable>
    readonly deleteNote: (input: {
      readonly id: string
      readonly idempotencyKey: string
    }) => Effect.Effect<void, ServerUnreachable>
  }
>()("offline-notes/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const store = yield* ServerStore

      const answer = (accepted: Effect.Effect<void>): Effect.Effect<void, ServerUnreachable> =>
        Effect.flatMap(store.state.get, (now) =>
          now.online
            ? Effect.andThen(Effect.sleep("300 millis"), accepted)
            : Effect.andThen(Effect.sleep("100 millis"), Effect.fail(new ServerUnreachable())),
        )

      return Server.of({
        saveNote: (input) => answer(store.commands.saveReceived(input)),
        deleteNote: (input) => answer(store.commands.deleteReceived(input)),
      })
    }),
  )
}
