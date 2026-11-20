import { Effect } from "effect"
import { Props, Reactive, Show, compose, withHandlers, withProps, withStore } from "spar"
import { ChatStore } from "./ChatStore.ts"
import { Message } from "./domain.ts"

export const MessageRow = compose(
  withProps({ message: Props.Reactive(Message) }),
  withStore(ChatStore, (store) => ({ retry: store.commands.retried })),
  withHandlers((props) => ({
    author: Reactive.map(props.message, (message) => message.author),
    text: Reactive.map(props.message, (message) => message.text),
    status: Reactive.map(props.message, (message) => message.status ?? ""),
    mine: Reactive.map(props.message, (message) => message.status !== null),
    failed: Reactive.map(props.message, (message) => message.status === "Failed"),
    onRetry: Effect.flatMap(props.message.get, (message) =>
      props.retry({ id: message.id, text: message.text }),
    ),
  })),
)((props) => (
  <li role="listitem" class="message">
    <strong class="author">{props.author}</strong> <span class="text">{props.text}</span>{" "}
    <Show when={props.mine}>
      <span class="status">{props.status}</span>
    </Show>{" "}
    <Show when={props.failed}>
      <button type="button" onClick={props.onRetry}>
        Retry
      </button>
    </Show>
  </li>
))
