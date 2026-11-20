import { Effect, Stream } from "effect"
import { ChatStore, storageKey } from "./ChatStore.ts"
import type { Message } from "./ChatStore.ts"
import { Server } from "./server/Server.ts"

const toSaved = (message: Message) =>
  message.status === "none"
    ? { author: message.author, text: message.text }
    : { author: message.author, text: message.text, status: message.status }

const save = (messages: ReadonlyArray<Message>): void =>
  localStorage.setItem(storageKey, JSON.stringify(messages.map(toSaved)))

export const persist = () =>
  Effect.gen(function* () {
    const store = yield* ChatStore

    yield* Stream.runForEach(store.select.messages.changes, (messages) =>
      Effect.sync(() => save(messages)),
    )
  })

export const receiveIncoming = () =>
  Effect.gen(function* () {
    const server = yield* Server
    const store = yield* ChatStore

    yield* Effect.forever(
      Effect.flatMap(server.receive, (incoming) => store.commands.received(incoming)),
    )
  })

const gapBelow = (log: HTMLElement): number => log.scrollHeight - log.scrollTop - log.clientHeight

const watchScroll = (log: HTMLElement): void => {
  if (log.dataset["watching"] !== undefined) return
  log.dataset["watching"] = "yes"
  log.addEventListener("scroll", () => {
    log.dataset["bottom"] = gapBelow(log) <= 40 ? "yes" : "no"
  })
}

const adjust = (messages: ReadonlyArray<Message>): void => {
  const log = document.querySelector('[role="log"]')
  if (!(log instanceof HTMLElement)) return
  watchScroll(log)
  const before = log.dataset["count"]
  const grew = before === undefined || Number(before) < messages.length
  const own = messages.at(-1)?.author === "You"
  const wasAtBottom = log.dataset["bottom"] !== "no"
  log.dataset["count"] = String(messages.length)
  if (grew && (before === undefined || own || wasAtBottom)) log.scrollTop = log.scrollHeight
}

export const keepInView = () =>
  Effect.gen(function* () {
    const store = yield* ChatStore

    yield* Stream.runForEach(store.select.messages.changes, (messages) =>
      Effect.andThen(
        Effect.sleep("30 millis"),
        Effect.sync(() => adjust(messages)),
      ),
    )
  })
