import { Schema } from "effect"
import { Store } from "spar"

export const Column = Schema.Literals(["todo", "doing", "done"])

export type Column = typeof Column.Type

export const Card = Schema.Struct({ title: Schema.String, column: Column })

export type Card = typeof Card.Type

const State = Schema.Struct({ cards: Schema.Array(Card) })

type State = typeof State.Type

const Title = Schema.Struct({ title: Schema.String })

type Title = typeof Title.Type

const initialState: State = {
  cards: [
    { title: "Write the spec", column: "todo" },
    { title: "Draw the screens", column: "todo" },
  ],
}

const doingLimit = 2

const find = (state: State, title: string): Card | undefined =>
  state.cards.find((card) => card.title === title)

const countIn = (state: State, column: Column): number =>
  state.cards.filter((card) => card.column === column).length

const rightOf = (column: Column): Column => (column === "todo" ? "doing" : "done")

const leftOf = (column: Column): Column => (column === "done" ? "doing" : "todo")

const moved = (state: State, title: string, to: (column: Column) => Column): State => {
  const found = find(state, title)
  return found === undefined
    ? state
    : {
        cards: [
          ...state.cards.filter((card) => card.title !== title),
          { title, column: to(found.column) },
        ],
      }
}

const fullWhenMovingTo =
  (to: (column: Column) => Column) =>
  (state: State, { title }: Title): string | null => {
    const found = find(state, title)
    return found !== undefined &&
      to(found.column) === "doing" &&
      countIn(state, "doing") >= doingLimit
      ? "Doing is full (2 cards)"
      : null
  }

const addRefusal = (state: State, { title }: Title): string | null =>
  title.trim().length === 0
    ? "A card needs a title"
    : state.cards.some((card) => card.title === title)
      ? `There is already a card called ${title}`
      : null

export class BoardStore extends Store.Tag<BoardStore>()("kanban/Board", {
  state: State,
  initialState,
  actions: {
    added: Store.action(
      Title,
      (state: State, { title }: Title): State => ({
        cards: [...state.cards, { title, column: "todo" }],
      }),
      addRefusal,
    ),
    movedRight: Store.action(
      Title,
      (state: State, { title }: Title): State => moved(state, title, rightOf),
      fullWhenMovingTo(rightOf),
    ),
    movedLeft: Store.action(
      Title,
      (state: State, { title }: Title): State => moved(state, title, leftOf),
      fullWhenMovingTo(leftOf),
    ),
    removed: Store.action(
      Title,
      (state: State, { title }): State => ({
        cards: state.cards.filter((card) => card.title !== title),
      }),
    ),
  },
  selectors: {
    cards: Store.selector(Schema.Array(Card), (state: State) => state.cards),
  },
}) {}
