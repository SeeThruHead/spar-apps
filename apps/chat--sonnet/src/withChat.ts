import { Effect, Schema, Stream } from "effect"
import { Handle, UiState } from "spar"
import { ChatStore } from "./ChatStore.ts"
import { Server } from "./server/Server.ts"
import { save } from "./server/Storage.ts"

export const withChat = Effect.fnUntraced(function* () {
  const store = yield* ChatStore
  const server = yield* Server
  const draft = yield* UiState.make("draft", Schema.String, "")
  const atBottom = yield* UiState.make("atBottom", Schema.Boolean, true)
  const input = yield* Handle.make
  const end = yield* Handle.make

  const onSubmit = Effect.gen(function* () {
    const typed = (yield* draft.get).trim()

    if (typed === "") return

    const id = yield* store.select.nextId.get

    yield* store.commands.submitted({ id, text: typed })
    yield* UiState.set(draft, "")
    yield* Handle.focus(input)
    yield* Handle.scrollIntoView(end)
  })

  const onIncoming = (message: { readonly author: string; readonly text: string }) =>
    Effect.gen(function* () {
      const following = yield* atBottom.get

      yield* store.commands.received(message)

      if (following) yield* Handle.scrollIntoView(end)
    })

  yield* Effect.forkScoped(Stream.runForEach(store.select.messages.changes, (all) => save(all)))
  yield* Effect.forkScoped(server.listen(onIncoming))
  yield* Effect.forkScoped(Effect.andThen(Effect.sleep("50 millis"), Handle.scrollIntoView(end)))

  return {
    messages: store.select.messages,
    draft,
    atBottom,
    input,
    end,
    onSubmit,
  }
})
