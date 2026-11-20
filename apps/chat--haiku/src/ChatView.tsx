import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"

export const MessageRowView = View.make(
  "MessageRowView",
  {
    author: Props.Reactive(Schema.String),
    text: Props.Reactive(Schema.String),
    status: Props.Reactive(Schema.String),
    retry: Props.Element,
  },
  (props) => (
    <li>
      <span class="author">{props.author}</span>
      <span class="text">{props.text}</span>
      <span class="status">{props.status}</span>
      {props.retry}
    </li>
  ),
)

export const RetryView = View.make(
  "RetryView",
  { onRetry: Props.Action },
  (props) => (
    <button type="button" onClick={props.onRetry}>
      Retry
    </button>
  ),
)

export const ChatView = View.make(
  "ChatView",
  {
    messages: Props.Element,
    log: Props.Handle,
    end: Props.Handle,
    input: Props.Handle,
    field: Form.Field(Schema.String),
    onSubmit: Props.Action,
  },
  (props) => (
    <main class="chat">
      <h1>Chat room</h1>
      <div class="log" role="log" aria-label="Messages" ref={props.log}>
        <ol>{props.messages}</ol>
        <div ref={props.end} />
      </div>
      <form aria-label="Send message" onSubmit={Events.prevent(props.onSubmit)}>
        <input {...Form.text(props.field)} aria-label="Message" ref={props.input} />
        <button type="submit">Send</button>
      </form>
    </main>
  ),
)
