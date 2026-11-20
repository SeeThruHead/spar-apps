import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Incoming } from "./api.ts"
import { ChatServer } from "./server/ChatServer.ts"

export const KEY = "chat-room.v1"

const Status = Schema.Literals(["Sending", "Sent", "Failed"])

export type Status = typeof Status.Type

export const Message = Schema.Struct({
  id: Schema.Int,
  author: Schema.String,
  text: Schema.String,
  status: Schema.NullOr(Status),
})

export type Message = typeof Message.Type

const Attempt = Schema.Struct({ id: Schema.Int, text: Schema.String })

const State = Schema.Struct({ messages: Schema.Array(Message) })

type State = typeof State.Type

const Saved = Schema.Struct({
  author: Schema.String,
  text: Schema.String,
  status: Schema.NullOr(Status),
})

const starting: ReadonlyArray<Message> = [
  { id: 0, author: "Mira", text: "Morning, everyone.", status: null },
  { id: 1, author: "Tomas", text: "Coffee is ready in the kitchen.", status: null },
  { id: 2, author: "Mira", text: "Standup in ten minutes.", status: null },
]

const storedValue = (): unknown => {
  try {
    const raw = localStorage.getItem(KEY)
    return raw === null ? null : JSON.parse(raw)
  } catch {
    return null
  }
}

// A message that was still being sent when the page was left comes back as Failed.
const restored = (): ReadonlyArray<Message> => {
  const value = storedValue()
  return Schema.is(Schema.Array(Saved))(value)
    ? value.map(
        (item, index): Message => ({
          id: index,
          author: item.author,
          text: item.text,
          status: item.status === "Sending" ? "Failed" : item.status,
        }),
      )
    : starting
}

export const saveMessages = (messages: ReadonlyArray<Message>): void => {
  localStorage.setItem(
    KEY,
    JSON.stringify(messages.map(({ author, text, status }) => ({ author, text, status }))),
  )
}

const withStatus = (
  messages: ReadonlyArray<Message>,
  id: number,
  status: Status,
): ReadonlyArray<Message> =>
  messages.map((message) => (message.id === id ? { ...message, status } : message))

export class ChatStore extends Store.Tag<ChatStore>()("chat/Room", {
  state: State,
  initialState: { messages: restored() },
  actions: {
    posted: Store.action(Attempt, (state: State, { id, text }): State => ({
      messages: [...state.messages, { id, author: "You", text, status: "Sending" }],
    })),
    retried: Store.action(Attempt, (state: State, { id }): State => ({
      messages: withStatus(state.messages, id, "Sending"),
    })),
    delivered: Store.action(
      Schema.Int,
      (state: State, id): State => ({ messages: withStatus(state.messages, id, "Sent") }),
    ),
    failed: Store.action(
      Schema.Int,
      (state: State, id): State => ({ messages: withStatus(state.messages, id, "Failed") }),
    ),
    arrived: Store.action(Incoming, (state: State, incoming): State => ({
      messages: [
        ...state.messages,
        {
          id: state.messages.length,
          author: incoming.author,
          text: incoming.text,
          status: null,
        },
      ],
    })),
  },
  selectors: {
    messages: Store.selector(Schema.Array(Message), (state: State) => state.messages),
    total: Store.selector(Schema.Int, (state: State) => state.messages.length),
  },
}) {}

export const sendsPosted = Store.after(
  ChatStore.actions.posted,
  Effect.fnUntraced(function* (attempt, _state: State, send) {
    const server = yield* ChatServer

    yield* Effect.catchTag(
      server.send(attempt.text).pipe(
        Effect.andThen(() => send(ChatStore.actions.delivered, attempt.id)),
      ),
      "SendFailed",
      () => send(ChatStore.actions.failed, attempt.id),
    )
  }),
)

export const sendsRetried = Store.after(
  ChatStore.actions.retried,
  Effect.fnUntraced(function* (attempt, _state: State, send) {
    const server = yield* ChatServer

    yield* Effect.catchTag(
      server.send(attempt.text).pipe(
        Effect.andThen(() => send(ChatStore.actions.delivered, attempt.id)),
      ),
      "SendFailed",
      () => send(ChatStore.actions.failed, attempt.id),
    )
  }),
)
