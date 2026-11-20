import { Duration, Effect, Schema, Stream, pipe } from "effect"
import { Handle, Props, Reactive, Router, View } from "spar"
import { Question, isQuestionId, total } from "./data.ts"
import { FaqStore } from "./FaqStore.ts"
import { FaqParams, faqRoute } from "./routes.ts"
import { Part, segmentsOf } from "./search.ts"
import {
  AnswerView,
  FaqView,
  GroupView,
  MarkView,
  NoMatches,
  PartsView,
  PlainView,
  QuestionView,
} from "./FaqView.tsx"

const PartRow = View.taking(
  { part: Props.Reactive(Part) },
  Effect.fnUntraced(function* ({ part }) {
    const text = Reactive.map(part, (now) => now.text)
    const marked = yield* pipe(
      Reactive.map(part, (now) => now.marked),
      Reactive.when(MarkView, { text }),
    )
    const plain = yield* pipe(
      Reactive.map(part, (now) => !now.marked),
      Reactive.when(PlainView, { text }),
    )

    return { marked, plain }
  }),
)(PartsView)

const QuestionRow = View.taking(
  { question: Props.Reactive(Question), id: Schema.String },
  Effect.fnUntraced(function* ({ question, id }) {
    const store = yield* FaqStore
    const router = yield* Router.Router
    const scroll = yield* Handle.make
    const isOpen = Reactive.map(store.select.open, (ids) => ids.includes(id))
    const linkedHere = Reactive.map(store.select.linked, (linked) => linked === id)
    const pair = yield* Reactive.zip(question, store.select.term)
    const parts = yield* pipe(
      Reactive.map(pair, ([item, term]) => segmentsOf(item.question, term)),
      Reactive.mapBy(
        (part: Part) => String(part.index),
        PartRow,
        (part) => ({ part }),
      ),
    )

    yield* Effect.forkScoped(
      Stream.runForEach(Stream.filter(linkedHere.changes, (now) => now), () =>
        Effect.andThen(Effect.sleep(Duration.millis(1)), Handle.scrollIntoView(scroll)),
      ),
    )

    return {
      parts,
      expanded: Reactive.map(isOpen, (open): "true" | "false" => (open ? "true" : "false")),
      onToggle: store.commands.toggled(id),
      scroll,
      panel: yield* pipe(
        isOpen,
        Reactive.when(AnswerView, {
          text: Reactive.map(question, (now) => now.question),
          answer: Reactive.map(question, (now) => now.answer),
          link: router.link(faqRoute, { q: id }),
        }),
      ),
    }
  }),
)(QuestionView)

const Group = View.taking(
  { name: Schema.String },
  Effect.fnUntraced(function* ({ name }) {
    const store = yield* FaqStore
    const items = yield* pipe(
      Reactive.map(store.select.visible, (all) => all.filter((item) => item.group === name)),
      Reactive.mapBy(
        (item: Question) => item.id,
        QuestionRow,
        (item, id) => ({ question: item, id }),
      ),
    )

    return { name, items }
  }),
)(GroupView)

const showGroup = Effect.fnUntraced(function* (name: string) {
  const store = yield* FaqStore

  return yield* pipe(
    Reactive.map(store.select.visible, (all) => all.some((item) => item.group === name)),
    Reactive.when(Group, { name }),
  )
})

export const Faq = View.taking(
  { params: Props.Reactive(FaqParams) },
  Effect.fnUntraced(function* ({ params }) {
    const store = yield* FaqStore

    yield* Effect.forkScoped(
      Stream.runForEach(params.changes, (now) =>
        now.q !== undefined && isQuestionId(now.q) ? store.commands.linked(now.q) : Effect.void,
      ),
    )

    return {
      count: Reactive.map(
        store.select.visibleCount,
        (shown) => `Showing ${shown} of ${total} questions`,
      ),
      onSearch: store.commands.searched,
      noMatches: yield* pipe(
        Reactive.map(store.select.visibleCount, (shown) => shown === 0),
        Reactive.when(NoMatches, {}),
      ),
      orders: yield* showGroup("Orders"),
      shipping: yield* showGroup("Shipping"),
      returns: yield* showGroup("Returns"),
      payments: yield* showGroup("Payments"),
      account: yield* showGroup("Account"),
    }
  }),
)(FaqView)
