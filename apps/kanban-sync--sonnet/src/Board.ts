import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { BoardStore } from "./BoardStore.ts"
import {
  BoardPageView,
  CardView,
  ColumnView,
  LogLineView,
  MoveButtonView,
  ToastView,
} from "./BoardView.tsx"
import { columnOf, neighbours } from "./domain.ts"
import type { Card } from "./domain.ts"
import { SyncStore } from "./SyncStore.ts"
import type { Line } from "./SyncStore.ts"

const MoveButton = View.taking(
  { card: Schema.String, to: Schema.String },
  Effect.fnUntraced(function* ({ card, to }) {
    const board = yield* BoardStore

    return { label: `Move ${card} to ${to}`, onMove: board.commands.moved({ card, to }) }
  }),
)(MoveButtonView)

const CardRow = View.taking(
  { title: Schema.String },
  Effect.fnUntraced(function* ({ title }) {
    const board = yield* BoardStore

    return {
      title,
      buttons: yield* pipe(
        Reactive.map(board.select.cards, (cards) => neighbours(columnOf(cards, title))),
        Reactive.mapBy(
          (to: string) => to,
          MoveButton,
          (_to, key) => ({ card: title, to: key }),
        ),
      ),
    }
  }),
)(CardView)

const Column = View.taking(
  { name: Schema.String },
  Effect.fnUntraced(function* ({ name }) {
    const board = yield* BoardStore

    return {
      name,
      cards: yield* pipe(
        Reactive.map(board.select.cards, (cards) => cards.filter((card) => card.column === name)),
        Reactive.mapBy(
          (card: Card) => card.title,
          CardRow,
          (_card, key) => ({ title: key }),
        ),
      ),
    }
  }),
)(ColumnView)

const LogLine = View.taking(
  { text: Props.Reactive(Schema.String) },
  Effect.fnUntraced(function* ({ text }) {
    return { text }
  }),
)(LogLineView)

const Toast = View.taking(
  { id: Schema.String, text: Props.Reactive(Schema.String) },
  Effect.fnUntraced(function* ({ id, text }) {
    const sync = yield* SyncStore

    return { text, onDismiss: sync.commands.dismissed(id) }
  }),
)(ToastView)

export const BoardPage = View.connect(
  Effect.fnUntraced(function* () {
    const board = yield* BoardStore
    const sync = yield* SyncStore

    yield* board.commands.resumed()

    return {
      online: board.select.online,
      pending: board.select.pending,
      onToggle: board.commands.toggled(),
      todo: yield* View.child(Column, { name: "To do" }),
      doing: yield* View.child(Column, { name: "Doing" }),
      done: yield* View.child(Column, { name: "Done" }),
      log: yield* pipe(
        sync.select.log,
        Reactive.mapBy(
          (line: Line) => line.id,
          LogLine,
          (line) => ({ text: Reactive.map(line, (now) => now.text) }),
        ),
      ),
      toasts: yield* pipe(
        sync.select.toasts,
        Reactive.mapBy(
          (line: Line) => line.id,
          Toast,
          (line, key) => ({ id: key, text: Reactive.map(line, (now) => now.text) }),
        ),
      ),
    }
  }),
)(BoardPageView)
