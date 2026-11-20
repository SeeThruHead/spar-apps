import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"

export const RetryButtonView = View.make("RetryButtonView", { onRetry: Props.Action }, (props) => (
  <button type="button" onClick={props.onRetry}>
    Retry
  </button>
))

export const MessageRowView = View.make(
  "MessageRowView",
  {
    author: Props.Reactive(Schema.String),
    text: Props.Reactive(Schema.String),
    status: Props.Reactive(Schema.String),
    retry: Props.Element,
  },
  (props) => (
    <li class="message">
      <strong class="author">{props.author}</strong> <span class="text">{props.text}</span>{" "}
      <span class="status">{props.status}</span> {props.retry}
    </li>
  ),
)

export const ChatView = View.make(
  "ChatView",
  {
    rows: Props.Element,
    end: Props.Handle,
    input: Props.Handle,
    field: Form.Field(Schema.String),
    onScrolled: Props.Callback(Schema.Boolean),
    onSubmit: Props.Action,
  },
  (props) => (
    <main class="chat">
      <h1>Chat room</h1>
      <div
        class="log"
        role="log"
        aria-label="Messages"
        onScroll={(event) =>
          props.onScrolled(
            event.currentTarget.scrollHeight -
              event.currentTarget.scrollTop -
              event.currentTarget.clientHeight <=
              40,
          )
        }
      >
        <ul>{props.rows}</ul>
        <div ref={props.end} aria-hidden="true" />
      </div>
      <form aria-label="Send message" onSubmit={Events.prevent(props.onSubmit)}>
        <input type="text" {...Form.text(props.field)} aria-label="Message" ref={props.input} />
        <button type="submit">Send</button>
      </form>
    </main>
  ),
)
