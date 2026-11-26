import { Effect, Schema } from "effect"
import { Store } from "spar"
import { ChatServer, Incoming } from "./server/ChatServer.ts"

const Message = Schema.Struct({
  id: Schema.String,
  author: Schema.String,
  text: Schema.String,
  own: Schema.Boolean,
  status: Schema.NullOr(Schema.String),
})

type Message = typeof Message.Type

const State = Schema.Struct({ messages: Schema.Array(Message) })

type State = typeof State.Type

const Job = Schema.Struct({ id: Schema.String, text: Schema.String })

type Job = typeof Job.Type

const Answer = Schema.Struct({ id: Schema.String, ok: Schema.Boolean })

type Answer = typeof Answer.Type

const starting: State = {
  messages: [
    { id: "1", author: "Mira", text: "Morning, everyone.", own: false, status: null },
    { id: "2", author: "Tomas", text: "Coffee is ready in the kitchen.", own: false, status: null },
    { id: "3", author: "Mira", text: "Standup in ten minutes.", own: false, status: null },
  ],
}

const nextId = (state: State): string => String(state.messages.length + 1)

const append = (state: State, message: Message): State => ({
  messages: [...state.messages, message],
})

const withStatus = (state: State, id: string, status: string): State => ({
  messages: state.messages.map((message) => (message.id === id ? { ...message, status } : message)),
})

const stale = (message: Message): Message =>
  message.status === "Sending" ? { ...message, status: "Failed" } : message

export class ChatStore extends Store.Tag<ChatStore>()("chat-room/ChatStore", {
  state: State,
  initialState: starting,
  savedAs: "chat-room.v1",
  actions: {
    added: Store.action(Job, (state: State, job): State =>
      append(state, { id: job.id, author: "You", text: job.text, own: true, status: "Sending" }),
    ),
    received: Store.action(Incoming, (state: State, message): State =>
      append(state, {
        id: nextId(state),
        author: message.author,
        text: message.text,
        own: false,
        status: null,
      }),
    ),
    restored: Store.action(Schema.Void, (state: State): State => ({
      messages: state.messages.map(stale),
    })),
    retried: Store.action(Schema.String, (state: State, id: string): State =>
      withStatus(state, id, "Sending"),
    ),
  },
  selectors: {
    messages: Store.selector(Schema.Array(Message), (state: State) => state.messages),
    nextId: Store.selector(Schema.String, nextId),
  },
  tasks: {
    sent: Store.task(Job, {
      result: Answer,
      run: (job: Job) =>
        Effect.map(
          Effect.flatMap(ChatServer, (server) => server.send(job.text)),
          (ok): Answer => ({ id: job.id, ok }),
        ),
      finish: (state: State, answer: Answer): State =>
        withStatus(state, answer.id, answer.ok ? "Sent" : "Failed"),
      mode: "concurrent",
    }),
  },
}) {}
