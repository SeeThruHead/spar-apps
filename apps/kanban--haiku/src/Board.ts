import { Effect, Option, Schema, pipe } from "effect"
import { Form, Reactive, Store, View } from "spar"
import { BoardStore, Card, Column } from "./BoardStore.ts"
import { AlertView, BoardView, CardView, ColumnView, MoveButtonView } from "./BoardView.tsx"

const NewCard = Schema.Struct({ title: Schema.String })

const rightOf = (column: Column): Column => (column === "todo" ? "doing" : "done")

const leftOf = (column: Column): Column => (column === "done" ? "doing" : "todo")

const told = (refused: Option.Option<Store.Refusal>): string =>
  Option.match(refused, {
    onNone: () => "",
    onSome: (refusal) => refusal.reason,
  })

const CardPanel = View.taking(
  { title: Schema.String, column: Column },
  Effect.fnUntraced(function* ({ title, column }) {
    const store = yield* BoardStore

    const left = yield* pipe(
      Reactive.succeed(column !== "todo"),
      Reactive.when(MoveButtonView, {
        label: `Move ${title} left`,
        onMove: store.commands.moved({ title, to: leftOf(column) }),
      }),
    )

    const right = yield* pipe(
      Reactive.succeed(column !== "done"),
      Reactive.when(MoveButtonView, {
        label: `Move ${title} right`,
        onMove: store.commands.moved({ title, to: rightOf(column) }),
      }),
    )

    return {
      title,
      left,
      right,
      onRemove: store.commands.removed({ title }),
    }
  }),
)(CardView)

const ColumnPanel = View.taking(
  { column: Column, name: Schema.String },
  Effect.fnUntraced(function* ({ column, name }) {
    const store = yield* BoardStore

    const cards = Reactive.map(store.select.cards, (all) =>
      all.filter((card: Card) => card.column === column),
    )

    return {
      name,
      count: Reactive.map(cards, (list) => list.length),
      cards: yield* pipe(
        cards,
        Reactive.mapBy(
          (card: Card) => card.title,
          CardPanel,
          (_card, title) => ({ title, column }),
        ),
      ),
    }
  }),
)(ColumnView)

export const Board = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* BoardStore
    const form = yield* Form.make(NewCard, { title: "" })

    const alert = yield* pipe(
      Reactive.map(store.refused, Option.isSome),
      Reactive.when(AlertView, { message: Reactive.map(store.refused, told) }),
    )

    return {
      alert,
      field: form.field("title"),
      busy: form.submitting,
      onSubmit: form.submitThen(({ title }) => store.commands.added({ title }), form.reset),
      todo: yield* View.child(ColumnPanel, { column: "todo", name: "To do" }),
      doing: yield* View.child(ColumnPanel, { column: "doing", name: "Doing" }),
      done: yield* View.child(ColumnPanel, { column: "done", name: "Done" }),
    }
  }),
)(BoardView)
