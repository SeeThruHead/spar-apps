import { Schema } from "effect"
import { Store } from "spar"

export const Status = Schema.Literals(["Sending", "Sent", "Failed"])

export type Status = typeof Status.Type

export const Message = Schema.Struct({
  id: Schema.Int,
  author: Schema.String,
  text: Schema.String,
  status: Schema.NullOr(Status),
})

export type Message = typeof Message.Type

export const State = Schema.Struct({ messages: Schema.Array(Message) })

export type State = typeof State.Type

export type Incoming = { readonly author: string; readonly text: string }

const Arrived = Schema.Struct({ author: Schema.String, text: Schema.String })

const Sent = Schema.Struct({ id: Schema.Int, text: Schema.String })

const Change = Schema.Struct({ id: Schema.Int, status: Status })

const starting: ReadonlyArray<Message> = [
  { id: 1, author: "Mira", text: "Morning, everyone.", status: null },
  { id: 2, author: "Tomas", text: "Coffee is ready in the kitchen.", status: null },
  { id: 3, author: "Mira", text: "Standup in ten minutes.", status: null },
]

const append = (state: State, message: Omit<Message, "id">): State => ({
  messages: [...state.messages, { ...message, id: state.messages.length + 1 }],
})

const changed = (change: typeof Change.Type) =>
  (message: Message): Message => (message.id === change.id ? { ...message, status: change.status } : message)

const failedIfSending = (message: Message): Message =>
  message.status === "Sending" ? { ...message, status: "Failed" } : message

export class ChatStore extends Store.Tag<ChatStore>()("chat-room.v1", {
  state: State,
  initialState: { messages: starting },
  actions: {
    received: Store.action(Arrived, (state: State, incoming): State =>
      append(state, { author: incoming.author, text: incoming.text, status: null }),
    ),
    sent: Store.action(Sent, (state: State, sent): State => ({
      messages: [...state.messages, { id: sent.id, author: "You", text: sent.text, status: "Sending" }],
    })),
    statusChanged: Store.action(Change, (state: State, change): State => ({
      messages: state.messages.map(changed(change)),
    })),
    interrupted: Store.action(Schema.Void, (state: State): State => ({
      messages: state.messages.map(failedIfSending),
    })),
  },
  selectors: {
    messages: Store.selector(Schema.Array(Message), (state: State) => state.messages),
  },
}) {}
