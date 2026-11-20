import { Context, Effect, Layer, Schema } from "effect"
import type { Change } from "../domain.ts"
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
>()("offline/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const store = yield* ServerStore

      const call = Effect.fnUntraced(function* (change: Change) {
        const online = yield* store.select.online.get

        if (!online) {
          yield* Effect.sleep("100 millis")
          return yield* new ServerUnreachable()
        }

        yield* Effect.sleep("300 millis")
        yield* store.commands.applied(change)
      })

      return Server.of({
        saveNote: ({ id, title, body, idempotencyKey }) =>
          call({ key: idempotencyKey, kind: "save", id, title, body }),
        deleteNote: ({ id, idempotencyKey }) =>
          call({ key: idempotencyKey, kind: "delete", id, title: "", body: "" }),
      })
    }),
  )
}
