import type { Answer, Choice, Counts } from "../poll.ts"

type ServerRecord = {
  readonly counts: Counts
  readonly votedFor: Choice | null
}

const storageKey = "live-poll/server"

const starting: ServerRecord = {
  counts: { Rust: 9, Go: 6, Elixir: 4, Zig: 2 },
  votedFor: null,
}

const read = (): ServerRecord => {
  const raw = localStorage.getItem(storageKey)
  return raw === null ? starting : JSON.parse(raw)
}

const write = (record: ServerRecord): void => {
  localStorage.setItem(storageKey, JSON.stringify(record))
}

const accept = (record: ServerRecord, choice: Choice): Answer => {
  write({
    counts: { ...record.counts, [choice]: record.counts[choice] + 1 },
    votedFor: choice,
  })
  return { outcome: "accepted", choice }
}

export const castVote = (choice: Choice): Answer => {
  const record = read()
  return record.votedFor === null
    ? accept(record, choice)
    : { outcome: "refused", choice: record.votedFor }
}

export const readCounts = (): Counts => read().counts
