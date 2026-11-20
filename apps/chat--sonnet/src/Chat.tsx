import { Effect, Schema } from "effect"
import { Events, For, Handle, UiState, compose, withEffect, withStore } from "spar"
import { keepInView, persist, receiveIncoming } from "./behaviours.ts"
import { ChatStore } from "./ChatStore.ts"
import { MessageRow } from "./MessageRow.tsx"

const freshId = (): string => `u${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`

const withComposer = Effect.fnUntraced(function* () {
  const store = yield* ChatStore
  const draft = yield* UiState.make("draft", Schema.String, "")
  const input = yield* Handle.make

  const onSubmit = Effect.gen(function* () {
    const text = (yield* draft.get).trim()
    if (text === "") return
    yield* UiState.set(draft, "")
    yield* store.commands.submitted({ id: freshId(), text })
    yield* Handle.focus(input)
  })

  return {
    draft,
    input,
    onSubmit,
    onInput: (typed: string) => UiState.set(draft, typed),
  }
})

export const Chat = compose(
  withStore(ChatStore, (store) => ({ messages: store.select.messages })),
  withComposer,
  withEffect(persist),
  withEffect(keepInView),
  withEffect(receiveIncoming),
)((props) => (
  <main class="chat">
    <h1>Chat room</h1>
    <div role="log" aria-label="Messages" class="log">
      <ul class="messages">
        <For each={props.messages} by={(message) => message.id}>
          {(message) => <MessageRow message={message} />}
        </For>
      </ul>
    </div>
    <form aria-label="Send message" class="composer" onSubmit={Events.prevent(props.onSubmit)}>
      <input
        ref={props.input}
        type="text"
        aria-label="Message"
        autocomplete="off"
        value={props.draft}
        onInput={(event) => props.onInput(event.currentTarget.value)}
      />
      <button type="submit">Send</button>
    </form>
  </main>
))
