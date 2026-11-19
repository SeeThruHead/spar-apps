import { Effect, Option, Schema, pipe } from "effect"
import { Form, Props, Reactive, View } from "spar"
import type { Store } from "spar"
import { BoardStore, Direction } from "./BoardStore.ts"
import type { Column } from "./BoardStore.ts"
import { AlertView, BoardView, CardView, ColumnView, MoveButtonView } from "./BoardView.tsx"

const left: Direction = "left"

const right: Direction = "right"

const MoveButton = View.taking(
  { title: Schema.String, direction: Direction },
  Effect.fnUntraced(function* ({ title, direction }) {
    const store = yield* BoardStore

    return {
      label: `Move ${title} ${direction}`,
      onClick: store.commands.moved({ title, direction }),
    }
  }),
)(MoveButtonView)

const Alert = View.taking(
  { message: Props.Reactive(Schema.String) },
  Effect.fnUntraced(function* ({ message }) {
    return { message }
  }),
)(AlertView)

const Card = View.taking(
  { title: Schema.String, canLeft: Schema.Boolean, canRight: Schema.Boolean },
  Effect.fnUntraced(function* ({ title, canLeft, canRight }) {
    const store = yield* BoardStore

    return {
      title,
      left: yield* pipe(
        Reactive.succeed(canLeft),
        Reactive.when(MoveButton, { title, direction: left }),
      ),
      right: yield* pipe(
        Reactive.succeed(canRight),
        Reactive.when(MoveButton, { title, direction: right }),
      ),
      removeLabel: `Remove ${title}`,
      onRemove: store.commands.removed(title),
    }
  }),
)(CardView)

const ColumnPanel = View.taking(
  { name: Schema.String },
  Effect.fnUntraced(function* ({ name }) {
    const store = yield* BoardStore
    const cards = Reactive.map(
      store.select.columns,
      (columns) => columns.find((column) => column.name === name)?.cards ?? [],
    )

    return {
      name,
      count: Reactive.map(cards, (all) => all.length),
      cards: yield* pipe(
        cards,
        Reactive.mapBy(
          (title: string) => title,
          Card,
          (_title, key) => ({
            title: key,
            canLeft: name !== "To do",
            canRight: name !== "Done",
          }),
        ),
      ),
    }
  }),
)(ColumnView)

const Draft = Schema.Struct({ title: Schema.String })

const told = (refused: Option.Option<Store.Refusal>): string =>
  Option.match(refused, { onNone: () => "", onSome: (refusal) => refusal.reason })

export const Board = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* BoardStore
    const form = yield* Form.make(Draft, { title: "" })

    return {
      columns: yield* pipe(
        store.select.columns,
        Reactive.mapBy(
          (column: Column) => column.name,
          ColumnPanel,
          (_column, name) => ({ name }),
        ),
      ),
      alert: yield* pipe(
        Reactive.map(store.refused, Option.isSome),
        Reactive.when(Alert, { message: Reactive.map(store.refused, told) }),
      ),
      field: form.field("title"),
      busy: form.submitting,
      onSubmit: form.submitThen(
        ({ title }) => store.commands.added(title.trim()),
        form.reset,
      ),
    }
  }),
)(BoardView)
