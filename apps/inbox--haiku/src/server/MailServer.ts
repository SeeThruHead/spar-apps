import { Context, Effect, Layer, Schema } from "effect"
import { Message } from "../domain.ts"
import type { Folder } from "../domain.ts"

const storageKey = "mail.server.messages"

export const startingMessages: ReadonlyArray<Message> = [
  {
    id: 1,
    from: "Ada Lovelace",
    subject: "Engine notes",
    body: "The analytical engine draft is attached.",
    folder: "Inbox",
    read: false,
  },
  {
    id: 2,
    from: "Grace Hopper",
    subject: "Compiler meeting",
    body: "Can we move the meeting to Thursday?",
    folder: "Inbox",
    read: false,
  },
  {
    id: 3,
    from: "Alan Turing",
    subject: "Lunch on Friday",
    body: "Shall we try the new place on Friday?",
    folder: "Inbox",
    read: true,
  },
  {
    id: 4,
    from: "Katherine Johnson",
    subject: "Trajectory figures",
    body: "The figures for the launch are checked.",
    folder: "Archive",
    read: false,
  },
  {
    id: 5,
    from: "Edsger Dijkstra",
    subject: "Old thread",
    body: "Closing this thread.",
    folder: "Archive",
    read: true,
  },
]

const readAll = (): ReadonlyArray<Message> => {
  const saved = localStorage.getItem(storageKey)

  return saved === null
    ? startingMessages
    : Schema.decodeUnknownSync(Schema.Array(Message))(JSON.parse(saved))
}

const writeAll = (messages: ReadonlyArray<Message>): void => {
  localStorage.setItem(storageKey, JSON.stringify(messages))
}

const edit = (change: (messages: ReadonlyArray<Message>) => ReadonlyArray<Message>) =>
  Effect.sync(() => {
    writeAll(change(readAll()))

    return "ok"
  })

const setFolder =
  (id: number, folder: Folder) =>
  (messages: ReadonlyArray<Message>): ReadonlyArray<Message> =>
    messages.map((found) => (found.id === id ? { ...found, folder } : found))

const setRead =
  (id: number) =>
  (messages: ReadonlyArray<Message>): ReadonlyArray<Message> =>
    messages.map((found) => (found.id === id ? { ...found, read: true } : found))

export class MailServer extends Context.Service<
  MailServer,
  {
    readonly listMessages: Effect.Effect<ReadonlyArray<Message>>
    readonly getMessage: (id: number) => Effect.Effect<Message | null>
    readonly markRead: (id: number) => Effect.Effect<string>
    readonly archive: (id: number) => Effect.Effect<string>
    readonly unarchive: (id: number) => Effect.Effect<string>
  }
>()("mail/MailServer") {}

export const MailServerLive = Layer.effect(
  MailServer,
  Effect.succeed(
    MailServer.of({
      listMessages: Effect.andThen(
        Effect.sleep("300 millis"),
        Effect.sync(() => readAll()),
      ),
      getMessage: (id) =>
        Effect.andThen(
          Effect.sleep("300 millis"),
          Effect.sync(() => readAll().find((found) => found.id === id) ?? null),
        ),
      markRead: (id) => Effect.andThen(Effect.sleep("300 millis"), edit(setRead(id))),
      archive: (id) => Effect.andThen(Effect.sleep("2000 millis"), edit(setFolder(id, "Archive"))),
      unarchive: (id) =>
        Effect.andThen(Effect.sleep("2000 millis"), edit(setFolder(id, "Inbox"))),
    }),
  ),
)
