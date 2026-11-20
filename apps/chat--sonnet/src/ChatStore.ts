import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Incoming, Message, me } from "./domain.ts"
import type { Status } from "./domain.ts"
import { Server } from "./server/Server.ts"
import { readSaved } from "./server/Storage.ts"

const State = Schema.Struct({
  messages: Schema.Array(Message),
  nextId: Schema.Int,
})

type State = typeof State.Type

const starting: ReadonlyArray<Message> = [
  { id: 1, author: "Mira", text: "Morning, everyone.", status: null },
  { id: 2, author: "Tomas", text: "Coffee is ready in the kitchen.", status: null },
  { id: 3, author: "Mira", text: "Standup in ten minutes.", status: null },
]

const startMessages = readSaved() ?? starting

const initialState: State = {
  messages: startMessages,
  nextId: startMessages.length + 1,
}

const withStatus = (state: State, id: number, status: Status): State => ({
  ...state,
  messages: state.messages.map((message) => (message.id === id ? { ...message, status } : message)),
})

const statusIs = (state: State, id: number, status: Status): boolean =>
  state.messages.some((message) => message.id === id && message.status === status)

export class ChatStore extends Store.Tag<ChatStore>()("chat/ChatStore", {
  state: State,
  initialState,
  actions: {
    received: Store.action(Incoming, (state: State, { author, text }): State => ({
      messages: [...state.messages, { id: state.nextId, author, text, status: null }],
      nextId: state.nextId + 1,
    })),
    submitted: Store.action(
      Schema.Struct({ id: Schema.Int, text: Schema.String }),
      (state: State, { id, text }): State => ({
        messages: [...state.messages, { id, author: me, text, status: "Sending" }],
        nextId: Math.max(state.nextId, id + 1),
      }),
    ),
    delivered: Store.action(
      Schema.Struct({ id: Schema.Int }),
      (state: State, { id }): State => withStatus(state, id, "Sent"),
      (state, { id }) => (statusIs(state, id, "Sending") ? null : "The message is not being sent"),
    ),
    failed: Store.action(
      Schema.Struct({ id: Schema.Int }),
      (state: State, { id }): State => withStatus(state, id, "Failed"),
      (state, { id }) => (statusIs(state, id, "Sending") ? null : "The message is not being sent"),
    ),
    retried: Store.action(
      Schema.Struct({ id: Schema.Int, text: Schema.String }),
      (state: State, { id }): State => withStatus(state, id, "Sending"),
      (state, { id }) =>
        statusIs(state, id, "Failed") ? null : "Only a failed message can be retried",
    ),
  },
  selectors: {
    messages: Store.selector(Schema.Array(Message), (state: State) => state.messages),
    nextId: Store.selector(Schema.Int, (state: State) => state.nextId),
  },
}) {}

export const deliverSubmitted = Store.after(
  ChatStore.actions.submitted,
  Effect.fnUntraced(function* (payload, _state: State, send) {
    const server = yield* Effect.service(Server)
    const ok = yield* Effect.match(server.send(payload.text), {
      onFailure: () => false,
      onSuccess: () => true,
    })

    if (ok) {
      yield* send(ChatStore.actions.delivered, { id: payload.id })
    } else {
      yield* send(ChatStore.actions.failed, { id: payload.id })
    }
  }),
)

export const deliverRetried = Store.after(
  ChatStore.actions.retried,
  Effect.fnUntraced(function* (payload, _state: State, send) {
    const server = yield* Effect.service(Server)
    const ok = yield* Effect.match(server.send(payload.text), {
      onFailure: () => false,
      onSuccess: () => true,
    })

    if (ok) {
      yield* send(ChatStore.actions.delivered, { id: payload.id })
    } else {
      yield* send(ChatStore.actions.failed, { id: payload.id })
    }
  }),
)
