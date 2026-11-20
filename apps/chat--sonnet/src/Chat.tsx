import { Events, For, UiState, compose } from "spar"
import { MessageRow } from "./MessageRow.tsx"
import { withChat } from "./withChat.ts"

const nearEnd = (element: HTMLElement): boolean =>
  element.scrollHeight - element.scrollTop - element.clientHeight <= 40

export const Chat = compose(withChat)((props) => (
  <main class="chat">
    <h1>Chat room</h1>
    <div
      role="log"
      aria-label="Messages"
      class="log"
      onScroll={(event) => UiState.set(props.atBottom, nearEnd(event.currentTarget))}
    >
      <ul role="list" class="messages">
        <For each={props.messages} by={(message) => String(message.id)}>
          {(message) => <MessageRow message={message} />}
        </For>
      </ul>
      <div ref={props.end} class="end" aria-hidden="true"></div>
    </div>
    <form aria-label="Send message" class="composer" onSubmit={Events.prevent(props.onSubmit)}>
      <label>
        Message{" "}
        <input
          type="text"
          ref={props.input}
          autocomplete="off"
          value={props.draft}
          onInput={(event) => UiState.set(props.draft, event.currentTarget.value)}
        />
      </label>
      <button type="submit">Send</button>
    </form>
  </main>
))
