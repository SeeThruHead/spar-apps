import { Effect } from "effect"
import { me } from "../domain.ts"
import type { Message } from "../domain.ts"

export const key = "chat-room.v1"

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const readStatus = (author: string, raw: unknown): Message["status"] | undefined => {
  if (author !== me) return null
  if (raw === "Sent" || raw === "Failed") return raw
  return raw === "Sending" ? "Failed" : undefined
}

const toMessage = (value: unknown, id: number): Message | undefined => {
  if (!isRecord(value)) return undefined
  const author = value["author"]
  const text = value["text"]
  if (typeof author !== "string" || typeof text !== "string") return undefined
  const status = readStatus(author, value["status"])
  return status === undefined ? undefined : { id, author, text, status }
}

const parse = (raw: string | null): ReadonlyArray<Message> | null => {
  if (raw === null) return null
  try {
    const value: unknown = JSON.parse(raw)
    if (!Array.isArray(value)) return null
    const items: ReadonlyArray<unknown> = value
    const messages = items.flatMap((item, index) => {
      const message = toMessage(item, index + 1)
      return message === undefined ? [] : [message]
    })
    return messages.length === items.length ? messages : null
  } catch {
    return null
  }
}

export const readSaved = (): ReadonlyArray<Message> | null => {
  try {
    return parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

export const save = (messages: ReadonlyArray<Message>) =>
  Effect.sync(() => {
    try {
      localStorage.setItem(
        key,
        JSON.stringify(
          messages.map(({ author, text, status }) => ({ author, text, status })),
        ),
      )
    } catch {
      return undefined
    }
  })
