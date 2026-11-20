import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Server } from "./server/Server.ts"
import { SyncStore } from "./SyncStore.ts"

export const ColumnName = Schema.Literals(["To do", "Doing", "Done"])

export type ColumnName = typeof ColumnName.Type

export const Card = Schema.Struct({ title: Schema.String, column: ColumnName })

export type Card = typeof Card.Type

const Move = Schema.Struct({
  id: Schema.Int,
  card: Schema.String,
  from: ColumnName,
  to: ColumnName,
})

type Move = typeof Move.Type

const Answer = Schema.Struct({
  id: Schema.Int,
  card: Schema.String,
  from: ColumnName,
  to: ColumnName,
  lockedBy: Schema.NullOr(Schema.String),
})

type Answer = typeof Answer.Type

const Board = Schema.Struct({
  cards: Schema.Array(Card),
  queue: Schema.Array(Move),
  sending: Schema.Boolean,
  online: Schema.Boolean,
  nextId: Schema.Int,
})

type Board = typeof Board.Type

const initialState: Board = {
  cards: [
    { title: "Write report", column: "To do" },
    { title: "Fix login bug", column: "To do" },
    { title: "Plan sprint", column: "To do" },
    { title: "Review design", column: "Doing" },
    { title: "Set up CI", column: "Done" },
  ],
  queue: [],
  sending: false,
  online: true,
  nextId: 1,
}

const relocate = (
  cards: ReadonlyArray<Card>,
  title: string,
  column: ColumnName,
): ReadonlyArray<Card> => [...cards.filter((card) => card.title !== title), { title, column }]

const columnOf = (cards: ReadonlyArray<Card>, title: string, fallback: ColumnName): ColumnName =>
  cards.find((card) => card.title === title)?.column ?? fallback

const refusalToSend = (board: Board): string | null =>
  board.sending
    ? "A move is already on its way"
    : !board.online
      ? "The switch is off"
      : board.queue.length === 0
        ? "Nothing is waiting to be sent"
        : null

const waitingToSend = (board: Board): boolean =>
  board.online && !board.sending && board.queue.length > 0

export class BoardStore extends Store.Tag<BoardStore>()("kanban/Board", {
  state: Board,
  initialState,
  actions: {
    moved: Store.action(
      Schema.Struct({ card: Schema.String, to: ColumnName }),
      (board: Board, { card, to }): Board => ({
        ...board,
        cards: relocate(board.cards, card, to),
        queue: [
          ...board.queue,
          { id: board.nextId, card, from: columnOf(board.cards, card, to), to },
        ],
        nextId: board.nextId + 1,
      }),
    ),
    toggled: Store.action(
      Schema.Void,
      (board: Board): Board => ({ ...board, online: !board.online }),
    ),
    resumed: Store.action(Schema.Void, (board: Board): Board => ({ ...board, sending: false })),
    sendStarted: Store.action(
      Schema.Void,
      (board: Board): Board => ({ ...board, sending: true }),
      refusalToSend,
    ),
    answered: Store.action(Answer, (board: Board, answer): Board =>
      answer.lockedBy === null
        ? {
            ...board,
            sending: false,
            queue: board.queue.filter((move) => move.id !== answer.id),
          }
        : {
            ...board,
            sending: false,
            cards: relocate(board.cards, answer.card, answer.from),
            queue: board.queue.filter(
              (move) => move.id !== answer.id && move.card !== answer.card,
            ),
          },
    ),
  },
  selectors: {
    cards: Store.selector(Schema.Array(Card), (board: Board) => board.cards),
    online: Store.selector(Schema.Boolean, (board: Board) => board.online),
    pending: Store.selector(Schema.Int, (board: Board) => board.queue.length),
  },
}) {}

const sendOne = Store.after(
  BoardStore.actions.sendStarted,
  Effect.fnUntraced(function* (_payload, state: Board, send) {
    const move: Move | undefined = state.queue[0]
    if (move === undefined) return
    const server = yield* Server
    const answer = yield* server.move(move.card)

    yield* send(BoardStore.actions.answered, {
      id: move.id,
      card: move.card,
      from: move.from,
      to: move.to,
      lockedBy: answer.ok ? null : answer.lockedBy,
    })
  }),
)

const sendNextOnMove = Store.after(BoardStore.actions.moved, (_payload, state: Board, send) =>
  waitingToSend(state) ? send(BoardStore.actions.sendStarted, undefined) : Effect.void,
)

const sendNextOnSwitch = Store.after(BoardStore.actions.toggled, (_payload, state: Board, send) =>
  waitingToSend(state) ? send(BoardStore.actions.sendStarted, undefined) : Effect.void,
)

const sendNextOnResume = Store.after(BoardStore.actions.resumed, (_payload, state: Board, send) =>
  waitingToSend(state) ? send(BoardStore.actions.sendStarted, undefined) : Effect.void,
)

const sendNextOnAnswer = Store.after(
  BoardStore.actions.answered,
  (_payload, state: Board, send) =>
    waitingToSend(state) ? send(BoardStore.actions.sendStarted, undefined) : Effect.void,
)

const reportAnswer = Store.after(
  BoardStore.actions.answered,
  Effect.fnUntraced(function* (answer: Answer) {
    const sync = yield* SyncStore
    const where = `${answer.card} to ${answer.to}`

    yield* sync.commands.logged(answer.lockedBy === null ? `Accepted: ${where}` : `Refused: ${where}`)
    yield* (answer.lockedBy === null
      ? Effect.void
      : sync.commands.toasted(
          `Could not move ${answer.card}: it is locked by ${answer.lockedBy}. The move was undone.`,
        ))
  }),
)

export const boardReactions = [
  sendOne,
  sendNextOnMove,
  sendNextOnSwitch,
  sendNextOnResume,
  sendNextOnAnswer,
  reportAnswer,
]
