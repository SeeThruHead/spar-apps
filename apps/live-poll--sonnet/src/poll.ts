import { Schema } from "effect"

export const QUESTION = "Which language should the team learn next?"

export const OPTIONS: ReadonlyArray<string> = ["Rust", "Go", "Elixir", "Zig"]

export const STARTING_COUNTS: ReadonlyArray<number> = [9, 6, 4, 2]

export const Row = Schema.Struct({
  name: Schema.String,
  count: Schema.Finite,
  percent: Schema.Finite,
})

export type Row = typeof Row.Type

export const percents = (counts: ReadonlyArray<number>): ReadonlyArray<number> => {
  const total = counts.reduce((sum, count) => sum + count, 0)
  const parts = counts.map((count) => {
    const rem = total === 0 ? 0 : (count * 100) % total
    const floor = total === 0 ? 0 : (count * 100 - rem) / total
    return { floor, rem }
  })
  const left = total === 0 ? 0 : 100 - parts.reduce((sum, part) => sum + part.floor, 0)

  return parts.map((part, index) => {
    const ahead = parts.filter(
      (other, at) => other.rem > part.rem || (other.rem === part.rem && at < index),
    ).length
    return part.floor + (ahead < left ? 1 : 0)
  })
}

export const plural = (count: number): string => `${count} ${count === 1 ? "vote" : "votes"}`

export const rowsOf = (counts: ReadonlyArray<number>): ReadonlyArray<Row> => {
  const shares = percents(counts)

  return OPTIONS.map((name, index) => ({
    name,
    count: counts[index] ?? 0,
    percent: shares[index] ?? 0,
  }))
}

export const totalText = (counts: ReadonlyArray<number> | null): string =>
  counts === null
    ? "Waiting for results…"
    : plural(counts.reduce((sum, count) => sum + count, 0))
