import { Effect, Option, Schema, pipe } from "effect"
import { Form, Reactive, Store, View } from "spar"
import { BoardStore, type Card, type Column } from "./BoardStore.ts"
import { BoardView, DoingCardView, DoneCardView, RefusalView, TodoCardView } from "./BoardView.tsx"

const Draft = Schema.Struct({
  title: Schema.String.check(Schema.makeFilter((title) => title.trim().length > 0 || "Write a title")),
})

const told = (refused: Option.Option<Store.Refusal>): string =>
  Option.match(refused, {
    onNone: () => "",
    onSome: (refusal) => refusal.reason,
  })

const cardKey = (card: Card): string => card.title

export const Board = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* BoardStore
    const form = yield* Form.make(Draft, { title: "" })

    const inColumn = (column: Column) =>
      Reactive.map(store.select.cards, (cards) => cards.filter((card) => card.column === column))

    const countOf = (column: Column) => Reactive.map(inColumn(column), (cards) => cards.length)

    const rowFor = (title: string) => ({
      title,
      onRight: store.commands.movedRight({ title }),
      onLeft: store.commands.movedLeft({ title }),
      onRemove: store.commands.removed({ title }),
    })

    return {
      todo: yield* pipe(
        inColumn("todo"),
        Reactive.mapBy(cardKey, TodoCardView, (_card, title) => rowFor(title)),
      ),
      doing: yield* pipe(
        inColumn("doing"),
        Reactive.mapBy(cardKey, DoingCardView, (_card, title) => rowFor(title)),
      ),
      done: yield* pipe(
        inColumn("done"),
        Reactive.mapBy(cardKey, DoneCardView, (_card, title) => rowFor(title)),
      ),
      todoCount: countOf("todo"),
      doingCount: countOf("doing"),
      doneCount: countOf("done"),
      alert: yield* pipe(
        Reactive.map(store.refused, (refused) => Option.isSome(refused)),
        Reactive.when(RefusalView, { message: Reactive.map(store.refused, told) }),
      ),
      field: form.field("title"),
      busy: form.submitting,
      onSubmit: form.submitThen(
        ({ title }) => store.commands.added({ title: title.trim() }),
        form.reset,
      ),
    }
  }),
)(BoardView)
