import { Effect, Option, Schema, pipe } from "effect"
import { Store } from "spar"
import { ChatServer } from "./server/ChatServer.ts"

const KEY = "chat-room.v1"

const Status = Schema.Literals(["Sending", "Sent", "Failed"])

export const Message = Schema.Struct({
  id: Schema.String,
  author: Schema.String,
  text: Schema.String,
  own: Schema.Boolean,
  status: Schema.NullOr(Status),
})

export type Message = typeof Message.Type

type Status = typeof Status.Type

const State = Schema.Struct({ messages: Schema.Array(Message) })

type State = typeof State.Type

const SentPayload = Schema.Struct({ id: Schema.String, text: Schema.String })

type SentPayload = typeof SentPayload.Type

const IncomingPayload = Schema.Struct({
  id: Schema.String,
  author: Schema.String,
  text: Schema.String,
})

const initialState: State = {
  messages: [
    { id: "start-1", author: "Mira", text: "Morning, everyone.", own: false, status: null },
    { id: "start-2", author: "Tomas", text: "Coffee is ready in the kitchen.", own: false, status: null },
    { id: "start-3", author: "Mira", text: "Standup in ten minutes.", own: false, status: null },
  ],
}

const withStatus = (
  messages: ReadonlyArray<Message>,
  id: string,
  status: Status,
): ReadonlyArray<Message> =>
  messages.map((message) => (message.id === id ? { ...message, status } : message))

const settle = (message: Message): Message =>
  message.status === "Sending" ? { ...message, status: "Failed" } : message

export class ChatStore extends Store.Tag<ChatStore>()("chat/ChatStore", {
  state: State,
  initialState,
  actions: {
    sent: Store.action(SentPayload, (state: State, sent): State => ({
      messages: [
        ...state.messages,
        { id: sent.id, author: "You", text: sent.text, own: true, status: "Sending" },
      ],
    })),
    delivered: Store.action(Schema.String, (state: State, id): State => ({
      messages: withStatus(state.messages, id, "Sent"),
    })),
    failed: Store.action(Schema.String, (state: State, id): State => ({
      messages: withStatus(state.messages, id, "Failed"),
    })),
    retried: Store.action(Schema.String, (state: State, id): State => ({
      messages: withStatus(state.messages, id, "Sending"),
    })),
    received: Store.action(IncomingPayload, (state: State, incoming): State => ({
      messages: [
        ...state.messages,
        {
          id: incoming.id,
          author: incoming.author,
          text: incoming.text,
          own: false,
          status: null,
        },
      ],
    })),
    restored: Store.action(Schema.Array(Message), (_state: State, saved): State => ({
      messages: saved.map(settle),
    })),
  },
  selectors: {
    messages: Store.selector(Schema.Array(Message), (state: State) => state.messages),
  },
}) {}

export const deliver = Store.after(
  ChatStore.actions.sent,
  Effect.fnUntraced(function* (payload: SentPayload, _state: State, send) {
    const server = yield* ChatServer

    yield* pipe(
      server.send(payload.text),
      Effect.andThen(() => send(ChatStore.actions.delivered, payload.id)),
      Effect.catchTag("SendFailed", () => send(ChatStore.actions.failed, payload.id)),
    )
  }),
)

export const redeliver = Store.after(
  ChatStore.actions.retried,
  Effect.fnUntraced(function* (id: string, state: State, send) {
    const server = yield* ChatServer
    const found = state.messages.find((message) => message.id === id)

    if (found === undefined) return

    yield* pipe(
      server.send(found.text),
      Effect.andThen(() => send(ChatStore.actions.delivered, id)),
      Effect.catchTag("SendFailed", () => send(ChatStore.actions.failed, id)),
    )
  }),
)

export const readSaved = (): Option.Option<ReadonlyArray<Message>> => {
  try {
    return Schema.decodeUnknownOption(Schema.Array(Message))(
      JSON.parse(localStorage.getItem(KEY) ?? "null"),
    )
  } catch {
    return Option.none()
  }
}

export const saveMessages = (messages: ReadonlyArray<Message>) =>
  Effect.sync(() => localStorage.setItem(KEY, JSON.stringify(messages)))

export { IncomingPayload, SentPayload }
