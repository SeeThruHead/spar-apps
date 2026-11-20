import { Schema } from "effect"

export const Choice = Schema.Literals(["Rust", "Go", "Elixir", "Zig"])

export type Choice = typeof Choice.Type

export const choices: ReadonlyArray<Choice> = ["Rust", "Go", "Elixir", "Zig"]

export const Counts = Schema.Struct({
  Rust: Schema.Finite,
  Go: Schema.Finite,
  Elixir: Schema.Finite,
  Zig: Schema.Finite,
})

export type Counts = typeof Counts.Type

export const Answer = Schema.Struct({
  outcome: Schema.Literals(["accepted", "refused"]),
  choice: Choice,
})

export type Answer = typeof Answer.Type

export const Row = Schema.Struct({
  choice: Choice,
  text: Schema.String,
  percent: Schema.Finite,
  bar: Schema.String,
})

export type Row = typeof Row.Type

const votesText = (count: number): string => `${count} ${count === 1 ? "vote" : "votes"}`

export const totalOf = (counts: Counts): number =>
  choices.reduce((sum, choice) => sum + counts[choice], 0)

export const totalText = (counts: Counts | null): string =>
  counts === null ? "Waiting for results…" : votesText(totalOf(counts))

type Share = {
  readonly choice: Choice
  readonly count: number
  readonly floor: number
  readonly remainder: number
}

const sharesOf = (counts: Counts): ReadonlyArray<Share> => {
  const total = totalOf(counts)
  return choices.map((choice) => ({
    choice,
    count: counts[choice],
    floor: total === 0 ? 0 : Math.floor((counts[choice] * 100) / total),
    remainder: total === 0 ? 0 : (counts[choice] * 100) % total,
  }))
}

export const percentsOf = (counts: Counts): ReadonlyArray<Share & { readonly percent: number }> => {
  const shares = sharesOf(counts)
  const total = totalOf(counts)
  const spare = total === 0 ? 0 : 100 - shares.reduce((sum, share) => sum + share.floor, 0)
  const luckiest = new Set(
    [...shares]
      .sort((a, b) => b.remainder - a.remainder)
      .slice(0, spare)
      .map((share) => share.choice),
  )
  return shares.map((share) => ({
    ...share,
    percent: share.floor + (luckiest.has(share.choice) ? 1 : 0),
  }))
}

export const rowsOf = (counts: Counts | null): ReadonlyArray<Row> =>
  counts === null
    ? []
    : percentsOf(counts).map((share) => ({
        choice: share.choice,
        text: `${share.choice}: ${votesText(share.count)}, ${share.percent}%`,
        percent: share.percent,
        bar: `width: ${share.percent}%`,
      }))
