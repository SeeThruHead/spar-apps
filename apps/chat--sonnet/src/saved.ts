import { Effect, Option, Schema } from "effect"

export const Status = Schema.Literals(["Sending", "Sent", "Failed"])

export type Status = typeof Status.Type

export const Message = Schema.Struct({
  id: Schema.String,
  author: Schema.String,
  text: Schema.String,
  status: Schema.NullOr(Status),
})

export type Message = typeof Message.Type

export const key = "chat-room.v1"

export const startingMessages: ReadonlyArray<Message> = [
  { id: "start-1", author: "Mira", text: "Morning, everyone.", status: null },
  { id: "start-2", author: "Tomas", text: "Coffee is ready in the kitchen.", status: null },
  { id: "start-3", author: "Mira", text: "Standup in ten minutes.", status: null },
]

const Stored = Schema.Array(
  Schema.Struct({
    author: Schema.String,
    text: Schema.String,
    status: Schema.optional(Schema.NullOr(Schema.String)),
  }),
)

type Stored = typeof Stored.Type

const statusOf = (status: string | null | undefined): Option.Option<Status> => {
  if (status === "Sent") return Option.some<Status>("Sent")
  if (status === "Failed") return Option.some<Status>("Failed")
  if (status === "Sending") return Option.some<Status>("Failed")

  return Option.none()
}

const toMessage = (item: Stored[number], index: number): Option.Option<Message> =>
  item.author === "You"
    ? Option.map(statusOf(item.status), (status) => ({
        id: `saved-${index}`,
        author: item.author,
        text: item.text,
        status,
      }))
    : Option.some({ id: `saved-${index}`, author: item.author, text: item.text, status: null })

const parsed = (): unknown => {
  try {
    const raw = localStorage.getItem(key)

    return raw === null ? null : JSON.parse(raw)
  } catch {
    return null
  }
}

export const loadMessages = (): ReadonlyArray<Message> =>
  Option.getOrElse(
    Option.flatMap(Schema.decodeUnknownOption(Stored)(parsed()), (items) =>
      Option.all(items.map(toMessage)),
    ),
    () => startingMessages,
  )

export const save = (messages: ReadonlyArray<Message>): Effect.Effect<void> =>
  Effect.sync(() => {
    try {
      localStorage.setItem(
        key,
        JSON.stringify(
          messages.map((message) =>
            message.status === null
              ? { author: message.author, text: message.text }
              : { author: message.author, text: message.text, status: message.status },
          ),
        ),
      )
    } catch {
      return
    }
  })
