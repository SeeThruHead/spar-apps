import { Context, Effect, Layer } from "effect"
import { seed } from "../domain.ts"
import type { Message } from "../domain.ts"

const storageKey = "inbox/server-data"

const read = (): ReadonlyArray<Message> => {
  const stored = localStorage.getItem(storageKey)
  const parsed: ReadonlyArray<Message> = stored === null ? seed : JSON.parse(stored)

  return parsed
}

const write = (messages: ReadonlyArray<Message>): void => {
  localStorage.setItem(storageKey, JSON.stringify(messages))
}

const after = <A>(millis: number, work: () => A): Effect.Effect<A> =>
  Effect.andThen(Effect.sleep(`${millis} millis`), Effect.sync(work))

const change = (id: string, update: (message: Message) => Message): (() => void) => () =>
  write(read().map((message) => (message.id === id ? update(message) : message)))

export class Server extends Context.Service<
  Server,
  {
    readonly listMessages: Effect.Effect<ReadonlyArray<Message>>
    readonly getMessage: (id: string) => Effect.Effect<Message | null>
    readonly markRead: (id: string) => Effect.Effect<void>
    readonly archive: (id: string) => Effect.Effect<void>
    readonly unarchive: (id: string) => Effect.Effect<void>
  }
>()("inbox/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      listMessages: Effect.suspend(() => after(300, read)),
      getMessage: (id) =>
        Effect.suspend(() =>
          after(300, () => read().find((message) => message.id === id) ?? null),
        ),
      markRead: (id) =>
        Effect.suspend(() => after(300, change(id, (message) => ({ ...message, read: true })))),
      archive: (id) =>
        Effect.suspend(() =>
          after(2000, change(id, (message) => ({ ...message, folder: "Archive" }))),
        ),
      unarchive: (id) =>
        Effect.suspend(() =>
          after(2000, change(id, (message) => ({ ...message, folder: "Inbox" }))),
        ),
    }),
  )
}
