import { Context, Effect, Layer, Schema } from "effect"
import { Folder, Message, startingMessages } from "../domain.ts"

const storageKey = "inbox/server/messages"

const parse = (raw: string): unknown => {
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const stored = (): Effect.Effect<ReadonlyArray<Message>> =>
  Effect.flatMap(
    Effect.sync(() => localStorage.getItem(storageKey)),
    (raw) =>
      raw === null
        ? Effect.succeed(startingMessages)
        : Effect.orElseSucceed(
            Schema.decodeUnknownEffect(Schema.Array(Message))(parse(raw)),
            () => startingMessages,
          ),
  )

const save = (messages: ReadonlyArray<Message>): Effect.Effect<void> =>
  Effect.sync(() => localStorage.setItem(storageKey, JSON.stringify(messages)))

const change = (id: number, edit: (message: Message) => Message): Effect.Effect<void> =>
  Effect.flatMap(stored(), (all) =>
    save(all.map((message) => (message.id === id ? edit(message) : message))),
  )

const answer = <A>(delay: "300 millis" | "2 seconds", effect: Effect.Effect<A>): Effect.Effect<A> =>
  Effect.andThen(Effect.sleep(delay), effect)

const moveTo =
  (folder: Folder) =>
  (message: Message): Message => ({ ...message, folder })

export class MailServer extends Context.Service<
  MailServer,
  {
    readonly listMessages: Effect.Effect<ReadonlyArray<Message>>
    readonly getMessage: (id: string) => Effect.Effect<Message | null>
    readonly markRead: (id: number) => Effect.Effect<void>
    readonly archive: (id: number) => Effect.Effect<void>
    readonly unarchive: (id: number) => Effect.Effect<void>
  }
>()("inbox/MailServer") {
  static readonly layer = Layer.succeed(
    MailServer,
    MailServer.of({
      listMessages: answer("300 millis", stored()),
      getMessage: (id) =>
        answer(
          "300 millis",
          Effect.map(stored(), (all) => all.find((message) => String(message.id) === id) ?? null),
        ),
      markRead: (id) =>
        answer(
          "300 millis",
          change(id, (message) => ({ ...message, read: true })),
        ),
      archive: (id) => answer("2 seconds", change(id, moveTo("Archive"))),
      unarchive: (id) => answer("2 seconds", change(id, moveTo("Inbox"))),
    }),
  )
}
