import { Schema } from "effect"
import { Store } from "spar"

export const Column = Schema.Struct({
  name: Schema.String,
  cards: Schema.Array(Schema.String),
})

export type Column = typeof Column.Type

export const State = Schema.Struct({ columns: Schema.Array(Column) })

export type State = typeof State.Type

export const Direction = Schema.Literals(["left", "right"])

export type Direction = typeof Direction.Type

const Move = Schema.Struct({ title: Schema.String, direction: Direction })

type Move = typeof Move.Type

const initialState: State = {
  columns: [
    { name: "To do", cards: ["Write the spec", "Draw the screens"] },
    { name: "Doing", cards: [] },
    { name: "Done", cards: [] },
  ],
}

const limit = 2

const offset = (direction: Direction): number => (direction === "right" ? 1 : -1)

const sourceOf = (state: State, title: string): number =>
  state.columns.findIndex((column) => column.cards.includes(title))

const targetOf = (state: State, move: Move): number => {
  const source = sourceOf(state, move.title)
  return source < 0 ? -1 : source + offset(move.direction)
}

const moveRefusal = (state: State, move: Move): string | null => {
  const target = state.columns[targetOf(state, move)]
  return target === undefined
    ? "That card cannot move there"
    : target.name === "Doing" && target.cards.length >= limit
      ? `Doing is full (${limit} cards)`
      : null
}

const addRefusal = (state: State, title: string): string | null =>
  state.columns.some((column) => column.cards.includes(title.trim()))
    ? `There is already a card called ${title.trim()}`
    : null

const moved = (state: State, move: Move): State => {
  const source = sourceOf(state, move.title)
  const target = targetOf(state, move)
  return {
    columns: state.columns.map((column, index) =>
      index === source
        ? { ...column, cards: column.cards.filter((card) => card !== move.title) }
        : index === target
          ? { ...column, cards: [...column.cards, move.title] }
          : column,
    ),
  }
}

const added = (state: State, title: string): State =>
  title.trim() === ""
    ? state
    : {
        columns: state.columns.map((column, index) =>
          index === 0 ? { ...column, cards: [...column.cards, title.trim()] } : column,
        ),
      }

export class BoardStore extends Store.Tag<BoardStore>()("kanban/BoardStore", {
  state: State,
  initialState,
  actions: {
    added: Store.action(Schema.String, added, addRefusal),
    moved: Store.action(Move, moved, moveRefusal),
    removed: Store.action(
      Schema.String,
      (state: State, title: string): State => ({
        columns: state.columns.map((column) => ({
          ...column,
          cards: column.cards.filter((card) => card !== title),
        })),
      }),
    ),
  },
  selectors: {
    columns: Store.selector(Schema.Array(Column), (state: State) => state.columns),
  },
}) {}

export const BoardStoreLive = BoardStore.layerDurable({})
