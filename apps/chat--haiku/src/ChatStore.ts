import { Schema } from "effect"
import { Store } from "spar"

const Message = Schema.Struct({
  id: Schema.Int,
  author: Schema.String,
  text: Schema.String,
  status: Schema.String,
})

type Message = typeof Message.Type

const State = Schema.Struct({
  messages: Schema.Array(Message),
})

type State = typeof State.Type

const Incoming = Schema.Struct({
  author: Schema.String,
  text: Schema.String,
})

const Own = Schema.Struct({
  id: Schema.Int,
  text: Schema.String,
})

const Settled = Schema.Struct({
  id: Schema.Int,
  ok: Schema.Boolean,
})

const initialState: State = {
  messages: [
    { id: 1, author: "Mira", text: "Morning, everyone.", status: "" },
    { id: 2, author: "Tomas", text: "Coffee is ready in the kitchen.", status: "" },
    { id: 3, author: "Mira", text: "Standup in ten minutes.", status: "" },
  ],
}

export class ChatStore extends Store.Tag<ChatStore>()("chat-room.v1", {
  state: State,
  initialState,
  actions: {
    received: Store.action(Incoming, (state: State, incoming: typeof Incoming.Type): State => ({
      messages: [
        ...state.messages,
        {
          id: state.messages.length + 1,
          author: incoming.author,
          text: incoming.text,
          status: "",
        },
      ],
    })),
    sent: Store.action(Own, (state: State, own: typeof Own.Type): State => ({
      messages: [
        ...state.messages,
        { id: own.id, author: "You", text: own.text, status: "Sending" },
      ],
    })),
    settled: Store.action(Settled, (state: State, change: typeof Settled.Type): State => ({
      messages: state.messages.map(
        (message): Message =>
          message.id === change.id
            ? { ...message, status: change.ok ? "Sent" : "Failed" }
            : message,
      ),
    })),
    retried: Store.action(Schema.Int, (state: State, id: number): State => ({
      messages: state.messages.map(
        (message): Message => (message.id === id ? { ...message, status: "Sending" } : message),
      ),
    })),
    recovered: Store.action(Schema.Void, (state: State): State => ({
      messages: state.messages.map(
        (message): Message =>
          message.status === "Sending" ? { ...message, status: "Failed" } : message,
      ),
    })),
  },
  selectors: {
    messages: Store.selector(Schema.Array(Message), (state: State) => state.messages),
    nextId: Store.selector(Schema.Int, (state: State) => state.messages.length + 1),
  },
}) {}
