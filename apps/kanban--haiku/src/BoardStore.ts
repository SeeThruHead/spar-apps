import { Schema } from "effect"
import { Store } from "spar"

export const Column = Schema.Literals(["todo", "doing", "done"])

export type Column = typeof Column.Type

export const Card = Schema.Struct({ title: Schema.String, column: Column })

export type Card = typeof Card.Type

const State = Schema.Struct({ cards: Schema.Array(Card) })

type State = typeof State.Type

const Named = Schema.Struct({ title: Schema.String })

type Named = typeof Named.Type

const Moved = Schema.Struct({ title: Schema.String, to: Column })

type Moved = typeof Moved.Type

const columns: ReadonlyArray<Column> = ["todo", "doing", "done"]

const initialState: State = {
  cards: [
    { title: "Write the spec", column: "todo" },
    { title: "Draw the screens", column: "todo" },
  ],
}

const doingCount = (state: State): number =>
  state.cards.filter((card) => card.column === "doing").length

const duplicateRefusal = (state: State, { title }: Named): string | null => {
  const name = title.trim()

  return state.cards.some((card) => card.title === name)
    ? `There is already a card called ${name}`
    : null
}

const moveRefusal = (state: State, { title, to }: Moved): string | null => {
  const card = state.cards.find((found) => found.title === title)

  if (card === undefined) {
    return null
  }

  if (Math.abs(columns.indexOf(to) - columns.indexOf(card.column)) !== 1) {
    return "A card moves one column at a time"
  }

  if (to === "doing" && doingCount(state) >= 2) {
    return "Doing is full (2 cards)"
  }

  return null
}

export class BoardStore extends Store.Tag<BoardStore>()("kanban/Board", {
  state: State,
  initialState,
  actions: {
    added: Store.action(
      Named,
      (state: State, { title }: Named): State => {
        const name = title.trim()

        return name === "" ? state : { cards: [...state.cards, { title: name, column: "todo" }] }
      },
      duplicateRefusal,
    ),
    moved: Store.action(
      Moved,
      (state: State, { title, to }: Moved): State => {
        const card = state.cards.find((found) => found.title === title)

        return card === undefined
          ? state
          : {
              cards: [
                ...state.cards.filter((found) => found.title !== title),
                { title: card.title, column: to },
              ],
            }
      },
      moveRefusal,
    ),
    removed: Store.action(
      Named,
      (state: State, { title }: Named): State => ({
        cards: state.cards.filter((card) => card.title !== title),
      }),
    ),
  },
  selectors: {
    cards: Store.selector(Schema.Array(Card), (state: State) => state.cards),
  },
}) {}
