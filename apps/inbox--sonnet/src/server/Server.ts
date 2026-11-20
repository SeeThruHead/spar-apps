import { Context, Effect, Layer, Schema } from "effect"
import { Message, ServerUnreachable, startingMessages } from "../api.ts"

const storageKey = "mail-server-data"

const Stored = Schema.Array(Message)

const read = (): ReadonlyArray<Message> => {
  const raw = localStorage.getItem(storageKey)

  return raw === null ? startingMessages : Schema.decodeUnknownSync(Stored)(JSON.parse(raw))
}

const write = (messages: ReadonlyArray<Message>): void =>
  localStorage.setItem(storageKey, JSON.stringify(messages))

const update = (id: number, change: (message: Message) => Message): void =>
  write(read().map((message) => (message.id === id ? change(message) : message)))

const done = (): "ok" => "ok"

const after = <A>(millis: number, run: () => A): Effect.Effect<A> =>
  Effect.flatMap(Effect.sleep(millis), () => Effect.sync(run))

export class Server extends Context.Service<
  Server,
  {
    readonly listMessages: Effect.Effect<ReadonlyArray<Message>, ServerUnreachable>
    readonly getMessage: (id: string) => Effect.Effect<Message | null, ServerUnreachable>
    readonly markRead: (id: number) => Effect.Effect<"ok">
    readonly archive: (id: number) => Effect.Effect<"ok">
    readonly unarchive: (id: number) => Effect.Effect<"ok">
  }
>()("mail/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      listMessages: after(300, read),
      getMessage: (id) => after(300, () => read().find((message) => String(message.id) === id) ?? null),
      markRead: (id) =>
        after(300, () => {
          update(id, (message) => ({ ...message, read: true }))

          return done()
        }),
      archive: (id) =>
        after(2000, () => {
          update(id, (message) => ({ ...message, folder: "Archive" }))

          return done()
        }),
      unarchive: (id) =>
        after(2000, () => {
          update(id, (message) => ({ ...message, folder: "Inbox" }))

          return done()
        }),
    }),
  )
}
