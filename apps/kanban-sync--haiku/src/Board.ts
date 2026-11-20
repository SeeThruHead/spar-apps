import { Effect, Schema, pipe } from "effect"
import { Reactive, View } from "spar"
import { BoardStore, Card, ColumnName } from "./BoardStore.ts"
import {
  BoardView,
  CardView,
  ColumnView,
  LogLineView,
  MoveButtonView,
  ToastView,
} from "./BoardView.tsx"
import { SyncStore } from "./SyncStore.ts"
import type { Line } from "./SyncStore.ts"

const CardRow = View.taking(
  { title: Schema.String, column: ColumnName },
  Effect.fnUntraced(function* ({ title, column }) {
    const board = yield* BoardStore

    return {
      title,
      toTodo: yield* pipe(
        Reactive.succeed(column === "Doing"),
        Reactive.when(MoveButtonView, {
          label: `Move ${title} to To do`,
          onMove: board.commands.moved({ card: title, to: "To do" }),
        }),
      ),
      toDoing: yield* pipe(
        Reactive.succeed(column !== "Doing"),
        Reactive.when(MoveButtonView, {
          label: `Move ${title} to Doing`,
          onMove: board.commands.moved({ card: title, to: "Doing" }),
        }),
      ),
      toDone: yield* pipe(
        Reactive.succeed(column === "Doing"),
        Reactive.when(MoveButtonView, {
          label: `Move ${title} to Done`,
          onMove: board.commands.moved({ card: title, to: "Done" }),
        }),
      ),
    }
  }),
)(CardView)

const Column = View.taking(
  { name: ColumnName },
  Effect.fnUntraced(function* ({ name }) {
    const board = yield* BoardStore

    return {
      name,
      cards: yield* pipe(
        Reactive.map(board.select.cards, (cards) => cards.filter((card) => card.column === name)),
        Reactive.mapBy(
          (card: Card) => card.title,
          CardRow,
          (_card, title) => ({ title, column: name }),
        ),
      ),
    }
  }),
)(ColumnView)

export const BoardPage = View.connect(
  Effect.fnUntraced(function* () {
    const board = yield* BoardStore
    const sync = yield* SyncStore

    yield* board.commands.resumed()

    return {
      online: Reactive.map(board.select.online, (on): "true" | "false" => (on ? "true" : "false")),
      pending: Reactive.map(board.select.pending, String),
      onToggle: board.commands.toggled(),
      todo: yield* View.child(Column, { name: "To do" }),
      doing: yield* View.child(Column, { name: "Doing" }),
      done: yield* View.child(Column, { name: "Done" }),
      log: yield* pipe(
        sync.select.log,
        Reactive.mapBy(
          (line: Line) => String(line.id),
          LogLineView,
          (line) => ({ text: Reactive.map(line, (now) => now.text) }),
        ),
      ),
      toasts: yield* pipe(
        sync.select.toasts,
        Reactive.mapBy(
          (toast: Line) => String(toast.id),
          ToastView,
          (toast, id) => ({
            text: Reactive.map(toast, (now) => now.text),
            onDismiss: sync.commands.dismissed(Number(id)),
          }),
        ),
      ),
    }
  }),
)(BoardView)
