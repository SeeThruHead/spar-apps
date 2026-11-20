import { Option, Schema } from "effect"
import { OPTIONS, STARTING_COUNTS } from "../poll.ts"

const COUNTS_KEY = "poll/server/counts"
const VOTED_KEY = "poll/server/voted"
const CHOICE_KEY = "poll/page/choice"

const parse = (raw: string): unknown => {
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const decodeCounts = Schema.decodeUnknownOption(Schema.Array(Schema.Finite))

export const readCounts = (): ReadonlyArray<number> =>
  Option.getOrElse(
    Option.filter(
      Option.flatMap(Option.fromNullishOr(localStorage.getItem(COUNTS_KEY)), (raw) =>
        decodeCounts(parse(raw)),
      ),
      (counts) => counts.length === OPTIONS.length,
    ),
    () => STARTING_COUNTS,
  )

export const writeCounts = (counts: ReadonlyArray<number>): void =>
  localStorage.setItem(COUNTS_KEY, JSON.stringify(counts))

export const hasVoted = (): boolean => localStorage.getItem(VOTED_KEY) === "yes"

export const markVoted = (): void => localStorage.setItem(VOTED_KEY, "yes")

export const readChoice = (): string | null => {
  const saved = localStorage.getItem(CHOICE_KEY)

  return saved !== null && OPTIONS.includes(saved) ? saved : null
}

export const writeChoice = (option: string): void => localStorage.setItem(CHOICE_KEY, option)
