import { Schema } from "effect"

export const columns: ReadonlyArray<string> = ["To do", "Doing", "Done"]

export const Card = Schema.Struct({ title: Schema.String, column: Schema.String })

export type Card = typeof Card.Type

export const Move = Schema.Struct({
  id: Schema.Int,
  card: Schema.String,
  from: Schema.String,
  to: Schema.String,
})

export type Move = typeof Move.Type

export const State = Schema.Struct({
  cards: Schema.Array(Card),
  online: Schema.Boolean,
  queue: Schema.Array(Move),
  inflight: Schema.NullOr(Schema.Int),
  nextId: Schema.Int,
})

export type State = typeof State.Type

export const initialState: State = {
  cards: [
    { title: "Write report", column: "To do" },
    { title: "Fix login bug", column: "To do" },
    { title: "Plan sprint", column: "To do" },
    { title: "Review design", column: "Doing" },
    { title: "Set up CI", column: "Done" },
  ],
  online: true,
  queue: [],
  inflight: null,
  nextId: 1,
}

export const columnOf = (cards: ReadonlyArray<Card>, title: string): string | undefined =>
  cards.find((card) => card.title === title)?.column

export const placed = (
  cards: ReadonlyArray<Card>,
  title: string,
  column: string,
): ReadonlyArray<Card> => [...cards.filter((card) => card.title !== title), { title, column }]

export const neighbours = (column: string | undefined): ReadonlyArray<string> => {
  const index = column === undefined ? -1 : columns.indexOf(column)

  return index < 0 ? [] : columns.filter((_, at) => Math.abs(at - index) === 1)
}

export const startable = (state: State): Move | undefined =>
  state.online && state.inflight === null ? state.queue[0] : undefined
