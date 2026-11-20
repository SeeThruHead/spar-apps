import { Effect } from "effect"
import { Props, Reactive, Show, compose, withHandlers, withProps, withStore } from "spar"
import { ChatStore, Message } from "./ChatStore.ts"

export const MessageRow = compose(
  withProps({ message: Props.Reactive(Message) }),
  withStore(ChatStore, (store) => ({ retry: store.commands.retried })),
  withHandlers((props) => ({
    author: Reactive.map(props.message, (message) => message.author),
    text: Reactive.map(props.message, (message) => message.text),
    status: Reactive.map(props.message, (message) =>
      message.status === "none" ? "" : message.status,
    ),
    hasStatus: Reactive.map(props.message, (message) => message.status !== "none"),
    failed: Reactive.map(props.message, (message) => message.status === "Failed"),
    onRetry: Effect.flatMap(props.message.get, (message) => props.retry({ id: message.id })),
  })),
)((props) => (
  <li class="message">
    <span class="author">{props.author}</span> <span class="text">{props.text}</span>{" "}
    <Show when={props.hasStatus}>
      <span class="status">{props.status}</span>
    </Show>
    <Show when={props.failed}>
      <button type="button" onClick={props.onRetry}>
        Retry
      </button>
    </Show>
  </li>
))
