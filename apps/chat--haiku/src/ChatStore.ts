import { Effect, Schema } from "effect"
import { Store } from "spar"
import { ChatServer } from "./server/ChatServer.ts"

export const Status = Schema.Literals(["sending", "sent", "failed"])

export type Status = typeof Status.Type

export const Message = Schema.Struct({
  id: Schema.String,
  author: Schema.String,
  text: Schema.String,
  status: Schema.NullOr(Status),
})

export type Message = typeof Message.Type

const State = Schema.Struct({ messages: Schema.Array(Message) })

type State = typeof State.Type

const initialState: State = {
  messages: [
    { id: "starting-1", author: "Mira", text: "Morning, everyone.", status: null },
    { id: "starting-2", author: "Tomas", text: "Coffee is ready in the kitchen.", status: null },
    { id: "starting-3", author: "Mira", text: "Standup in ten minutes.", status: null },
  ],
}

const withStatus = (state: State, id: string, status: Status): State => ({
  messages: state.messages.map((message) => (message.id === id ? { ...message, status } : message)),
})

export class ChatStore extends Store.Tag<ChatStore>()("chat/ChatStore", {
  state: State,
  initialState,
  actions: {
    sendRequested: Store.action(
      Schema.Struct({ id: Schema.String, text: Schema.String }),
      (state: State, { id, text }): State => ({
        messages: [...state.messages, { id, author: "You", text, status: "sending" }],
      }),
    ),
    received: Store.action(
      Schema.Struct({ id: Schema.String, author: Schema.String, text: Schema.String }),
      (state: State, incoming): State => ({
        messages: [...state.messages, { ...incoming, status: null }],
      }),
    ),
    delivered: Store.action(
      Schema.Struct({ id: Schema.String }),
      (state: State, { id }): State => withStatus(state, id, "sent"),
    ),
    failed: Store.action(
      Schema.Struct({ id: Schema.String }),
      (state: State, { id }): State => withStatus(state, id, "failed"),
    ),
    retried: Store.action(
      Schema.Struct({ id: Schema.String, text: Schema.String }),
      (state: State, { id }): State => withStatus(state, id, "sending"),
    ),
    restored: Store.action(
      Schema.Array(Message),
      (_state: State, messages): State => ({ messages }),
    ),
  },
  selectors: {
    messages: Store.selector(Schema.Array(Message), (state: State) => state.messages),
  },
}) {}

const attempt = Effect.fnUntraced(function* (text: string) {
  const server = yield* ChatServer

  return yield* server.send(text)
})

export const reactions = [
  Store.after(ChatStore.actions.sendRequested, (payload, _state: State, send) =>
    Effect.flatMap(attempt(payload.text), (ok) =>
      ok
        ? send(ChatStore.actions.delivered, { id: payload.id })
        : send(ChatStore.actions.failed, { id: payload.id }),
    ),
  ),
  Store.after(ChatStore.actions.retried, (payload, _state: State, send) =>
    Effect.flatMap(attempt(payload.text), (ok) =>
      ok
        ? send(ChatStore.actions.delivered, { id: payload.id })
        : send(ChatStore.actions.failed, { id: payload.id }),
    ),
  ),
]
