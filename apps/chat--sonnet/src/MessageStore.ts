import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Message, loadMessages } from "./saved.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({ messages: Schema.Array(Message) })

type State = typeof State.Type

const initialState: State = { messages: loadMessages() }

const withStatus = (
  state: State,
  id: string,
  status: "Sending" | "Sent" | "Failed",
): State => ({
  messages: state.messages.map((message) => (message.id === id ? { ...message, status } : message)),
})

export class MessageStore extends Store.Tag<MessageStore>()("chat/MessageStore", {
  state: State,
  initialState,
  actions: {
    received: Store.action(
      Schema.Struct({ id: Schema.String, author: Schema.String, text: Schema.String }),
      (state: State, { id, author, text }): State => ({
        messages: [...state.messages, { id, author, text, status: null }],
      }),
    ),
    submitted: Store.action(
      Schema.Struct({ id: Schema.String, text: Schema.String }),
      (state: State, { id, text }): State => ({
        messages: [...state.messages, { id, author: "You", text, status: "Sending" }],
      }),
    ),
    settled: Store.action(
      Schema.Struct({ id: Schema.String, sent: Schema.Boolean }),
      (state: State, { id, sent }): State => withStatus(state, id, sent ? "Sent" : "Failed"),
    ),
    retried: Store.action(
      Schema.Struct({ id: Schema.String }),
      (state: State, { id }): State => withStatus(state, id, "Sending"),
      (state: State, { id }) =>
        state.messages.some((message) => message.id === id && message.status === "Failed")
          ? null
          : "Only a failed message can be retried",
    ),
  },
  selectors: {
    messages: Store.selector(Schema.Array(Message), (state: State) => state.messages),
  },
}) {}

const attempt = (text: string) =>
  Effect.gen(function* () {
    const server = yield* Server

    return yield* Effect.match(server.send(text), {
      onFailure: () => false,
      onSuccess: () => true,
    })
  })

export const sendsAfterSubmit = Store.after(
  MessageStore.actions.submitted,
  (payload, _state: State, send) =>
    Effect.gen(function* () {
      const sent = yield* attempt(payload.text)

      yield* send(MessageStore.actions.settled, { id: payload.id, sent })
    }),
)

export const sendsAfterRetry = Store.after(
  MessageStore.actions.retried,
  (payload, state: State, send) =>
    Effect.gen(function* () {
      const text = state.messages.find((message) => message.id === payload.id)?.text ?? ""
      const sent = yield* attempt(text)

      yield* send(MessageStore.actions.settled, { id: payload.id, sent })
    }),
)

export const MessageStoreLive = MessageStore.layer([sendsAfterSubmit, sendsAfterRetry])
