import { Effect, Schema, pipe } from "effect"
import { Handle, Props, Reactive, Router, UiState, View } from "spar"
import { Group, Question, Row, allQuestions, groups, matches, split } from "./data.ts"
import { FaqView, GroupView, ItemView, MarkRowView, NoMatchView } from "./FaqView.tsx"
import { Search, home } from "./routes.ts"

const Item = View.taking(
  {
    question: Props.Reactive(Question),
    term: Props.Reactive(Schema.String),
    open: Props.Reactive(Schema.Boolean),
    onToggle: Props.Action,
    scroll: Schema.Boolean,
  },
  Effect.fnUntraced(function* ({ question, term, open, onToggle, scroll }) {
    const router = yield* Router.Router
    const item = yield* Handle.make
    const found = yield* question.get

    const scrolled = Effect.forkScoped(
      Effect.ignore(Effect.andThen(Effect.sleep("100 millis"), Handle.scrollIntoView(item))),
    )

    if (scroll) yield* scrolled

    return {
      label: found.question,
      answer: found.answer,
      hidden: Reactive.map(term, (now) => !matches(found.question, now)),
      closed: Reactive.map(open, (now) => !now),
      expanded: Reactive.map(open, (now) => (now ? "true" : "false")),
      rows: yield* pipe(
        Reactive.map(term, (now) => split(found.question, now).rows),
        Reactive.mapBy(
          (row: Row) => String(row.index),
          MarkRowView,
          (row) => ({
            before: Reactive.map(row, (now) => now.before),
            hit: Reactive.map(row, (now) => now.hit),
          }),
        ),
      ),
      tail: Reactive.map(term, (now) => split(found.question, now).tail),
      onToggle,
      link: router.link(home, { q: found.id }),
      item,
    }
  }),
)(ItemView)

const GroupSection = View.taking(
  {
    group: Props.Reactive(Group),
    term: Props.Reactive(Schema.String),
    initial: Schema.String,
  },
  Effect.fnUntraced(function* ({ group, term, initial }) {
    const found = yield* group.get
    const startsOpen = found.questions.some((question) => question.id === initial)
    const openId = yield* UiState.make("open", Schema.String, startsOpen ? initial : "")

    return {
      name: found.name,
      hidden: Reactive.map(term, (now) => !found.questions.some((q) => matches(q.question, now))),
      items: yield* pipe(
        Reactive.map(group, (now) => now.questions),
        Reactive.mapBy(
          (question: Question) => question.id,
          Item,
          (question, id) => ({
            question,
            term,
            open: Reactive.map(openId, (now) => now === id),
            onToggle: UiState.update(openId, (now) => (now === id ? "" : id)),
            scroll: id === initial,
          }),
        ),
      ),
    }
  }),
)(GroupView)

export const Faq = View.taking(
  { params: Props.Reactive(Search) },
  Effect.fnUntraced(function* ({ params }) {
    const search = yield* UiState.make("search", Schema.String, "")
    const now = yield* params.get
    const initial = now.q ?? ""
    const term = Reactive.map(search, (text) => text.trim())
    const count = Reactive.map(
      term,
      (text) => allQuestions.filter((question) => matches(question.question, text)).length,
    )

    return {
      status: Reactive.map(count, (shown) => `Showing ${shown} of ${allQuestions.length} questions`),
      groups: yield* pipe(
        Reactive.succeed(groups),
        Reactive.mapBy(
          (group: Group) => group.id,
          GroupSection,
          (group) => ({ group, term, initial }),
        ),
      ),
      empty: yield* pipe(
        Reactive.map(count, (shown) => shown === 0),
        Reactive.when(NoMatchView, {}),
      ),
      onSearch: (text: string) => UiState.set(search, text),
    }
  }),
)(FaqView)
