import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Server } from "./server/Server.ts"

export const storageKey = "chat-room.v1"

const Status = Schema.Literals(["none", "Sending", "Sent", "Failed"])

type Status = typeof Status.Type

export const Message = Schema.Struct({
  id: Schema.String,
  author: Schema.String,
  text: Schema.String,
  status: Status,
})

export type Message = typeof Message.Type

const State = Schema.Struct({
  messages: Schema.Array(Message),
  nextId: Schema.Finite,
})

type State = typeof State.Type

const startingData: State = {
  messages: [
    { id: "m0", author: "Mira", text: "Morning, everyone.", status: "none" },
    { id: "m1", author: "Tomas", text: "Coffee is ready in the kitchen.", status: "none" },
    { id: "m2", author: "Mira", text: "Standup in ten minutes.", status: "none" },
  ],
  nextId: 3,
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null

const statusOf = (author: string, status: unknown): Status | null => {
  if (author !== "You") return "none"
  if (status === "Sending") return "Failed"
  if (status === "Sent" || status === "Failed") return status
  return null
}

const readMessage = (item: unknown, index: number): Message | null => {
  if (!isRecord(item)) return null
  const author = item["author"]
  const text = item["text"]
  if (typeof author !== "string" || typeof text !== "string") return null
  const status = statusOf(author, item["status"])
  return status === null ? null : { id: `m${index}`, author, text, status }
}

const present = (message: Message | null): message is Message => message !== null

const readAll = (raw: string): ReadonlyArray<Message> | null => {
  const parsed: unknown = JSON.parse(raw)
  if (!Array.isArray(parsed)) return null
  const items: ReadonlyArray<Message | null> = parsed.map((item: unknown, index: number) =>
    readMessage(item, index),
  )
  const messages = items.filter(present)
  return messages.length === items.length ? messages : null
}

const loadSaved = (): State => {
  try {
    const raw = localStorage.getItem(storageKey)
    const messages = raw === null ? null : readAll(raw)
    return messages === null ? startingData : { messages, nextId: messages.length }
  } catch {
    return startingData
  }
}

const withStatus = (state: State, id: string, status: Status): State => ({
  ...state,
  messages: state.messages.map((message) => (message.id === id ? { ...message, status } : message)),
})

const Identified = Schema.Struct({ id: Schema.String })

export class ChatStore extends Store.Tag<ChatStore>()("chat/ChatStore", {
  state: State,
  initialState: loadSaved(),
  actions: {
    submitted: Store.action(
      Schema.Struct({ id: Schema.String, text: Schema.String }),
      (state: State, { id, text }): State => ({
        ...state,
        messages: [...state.messages, { id, author: "You", text, status: "Sending" }],
      }),
    ),
    received: Store.action(
      Schema.Struct({ author: Schema.String, text: Schema.String }),
      (state: State, { author, text }): State => ({
        messages: [...state.messages, { id: `i${state.nextId}`, author, text, status: "none" }],
        nextId: state.nextId + 1,
      }),
    ),
    delivered: Store.action(
      Identified,
      (state: State, { id }): State => withStatus(state, id, "Sent"),
    ),
    failed: Store.action(
      Identified,
      (state: State, { id }): State => withStatus(state, id, "Failed"),
    ),
    retried: Store.action(
      Identified,
      (state: State, { id }): State => withStatus(state, id, "Sending"),
      (state, { id }) =>
        state.messages.some((message) => message.id === id && message.status === "Failed")
          ? null
          : "Only a failed message can be retried",
    ),
  },
  selectors: {
    messages: Store.selector(Schema.Array(Message), (state: State) => state.messages),
  },
}) {}

const attempt = (text: string): Effect.Effect<boolean, never, Server> =>
  Effect.flatMap(Effect.service(Server), (server) =>
    Effect.match(server.send(text), {
      onFailure: () => false,
      onSuccess: () => true,
    }),
  )

export const sendOnSubmit = Store.after(
  ChatStore.actions.submitted,
  Effect.fnUntraced(function* ({ id, text }, _state: State, send) {
    const ok = yield* attempt(text)
    if (ok) return yield* send(ChatStore.actions.delivered, { id })
    return yield* send(ChatStore.actions.failed, { id })
  }),
)

export const sendOnRetry = Store.after(
  ChatStore.actions.retried,
  Effect.fnUntraced(function* ({ id }, state: State, send) {
    const found = state.messages.find((message) => message.id === id)
    if (found === undefined) return
    const ok = yield* attempt(found.text)
    if (ok) return yield* send(ChatStore.actions.delivered, { id })
    return yield* send(ChatStore.actions.failed, { id })
  }),
)
