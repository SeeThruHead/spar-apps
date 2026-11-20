import { Effect, Schema } from "effect"
import {
  For,
  Handle,
  Props,
  Reactive,
  Router,
  Show,
  UiState,
  View,
  compose,
  withEffect,
  withHandlers,
  withProps,
  withUiState,
} from "spar"
import { QuestionSchema, TOTAL, account, matches, openIdOf, orders, payments, returns, segmentsOf, shipping, shownCount } from "./faq.ts"
import type { Question } from "./faq.ts"
import { faqRoute } from "./routes.ts"

const withItem = () => Effect.map(Handle.make, (item) => ({ item }))

const withOpen = (props: { readonly startId: string | null }) =>
  Effect.map(UiState.make("open", Schema.NullOr(Schema.String), props.startId), (open) => ({
    open,
  }))

const withLink = (props: {
  readonly question: Reactive.Reactive<Question>
  readonly startId: string | null
}) =>
  Effect.flatMap(Router.Router, (router) =>
    Effect.map(props.question.get, (now) => ({
      id: now.id,
      text: now.question,
      answer: now.answer,
      link: router.link(faqRoute, { q: now.id }),
      startOpen: now.id === props.startId,
    })),
  )

const FaqItem = compose(
  withProps({
    question: Props.Reactive(QuestionSchema),
    query: Props.Reactive(Schema.String),
    open: Props.Reactive(Schema.NullOr(Schema.String)),
    startId: Schema.NullOr(Schema.String),
    onPick: Props.Callback(Schema.String),
  }),
  withItem,
  withLink,
  withHandlers((props) => ({
    isOpen: Reactive.map(props.open, (current) => current === props.id),
    hidden: Reactive.map(props.query, (term) => !matches(props.text, term)),
    segments: Reactive.map(props.query, (term) => segmentsOf(props.text, term)),
    onToggle: props.onPick(props.id),
  })),
  withEffect((props) => (props.startOpen ? Handle.scrollIntoView(props.item) : Effect.void)),
)((props) => (
  <li ref={props.item} hidden={props.hidden}>
    <h3>
      <button type="button" aria-expanded={props.isOpen} onClick={props.onToggle}>
        <For each={props.segments} by={(segment) => segment.key}>
          {(segment) => (
            <span>
              <Show when={Reactive.map(segment, (now) => now.marked)}>
                <mark>{Reactive.map(segment, (now) => now.text)}</mark>
              </Show>
              <Show when={Reactive.map(segment, (now) => !now.marked)}>
                <span>{Reactive.map(segment, (now) => now.text)}</span>
              </Show>
            </span>
          )}
        </For>
      </button>
    </h3>
    <Show when={props.isOpen}>
      <section role="region" aria-label={props.text}>
        <p>{props.answer}</p>
        <p>
          <a href={props.link.href} onClick={props.link.onClick}>
            Link to this question
          </a>
        </p>
      </section>
    </Show>
  </li>
))

const Group = compose(
  withProps({
    name: Schema.String,
    questions: Schema.Array(QuestionSchema),
    query: Props.Reactive(Schema.String),
    startId: Schema.NullOr(Schema.String),
  }),
  withOpen,
  withHandlers((props) => ({
    hidden: Reactive.map(props.query, (term) =>
      props.questions.every((question) => !matches(question.question, term)),
    ),
    onPick: (id: string) =>
      UiState.update(props.open, (current: string | null): string | null =>
        current === id ? null : id,
      ),
  })),
)((props) => (
  <section role="region" aria-label={props.name} hidden={props.hidden}>
    <h2>{props.name}</h2>
    <ul>
      <For each={props.questions} by={(question) => question.id}>
        {(question) => (
          <FaqItem
            question={question}
            query={props.query}
            open={props.open}
            startId={props.startId}
            onPick={props.onPick}
          />
        )}
      </For>
    </ul>
  </section>
))

const FaqPage = compose(
  withProps({ q: Schema.optional(Schema.String) }),
  withUiState("query", Schema.String, ""),
  withHandlers((props) => ({
    status: Reactive.map(
      props.query,
      (term) => `Showing ${shownCount(term)} of ${TOTAL} questions`,
    ),
    none: Reactive.map(props.query, (term) => shownCount(term) === 0),
    startId: openIdOf(props.q),
  })),
)((props) => (
  <div class="faq">
    <input
      type="search"
      aria-label="Search questions"
      value={props.query}
      onInput={(event) => UiState.set(props.query, event.currentTarget.value)}
    />
    <p role="status" aria-label="Match count">
      {props.status}
    </p>
    <Show when={props.none}>
      <p>No questions match your search.</p>
    </Show>
    <Group name="Orders" questions={orders} query={props.query} startId={props.startId} />
    <Group name="Shipping" questions={shipping} query={props.query} startId={props.startId} />
    <Group name="Returns" questions={returns} query={props.query} startId={props.startId} />
    <Group name="Payments" questions={payments} query={props.query} startId={props.startId} />
    <Group name="Account" questions={account} query={props.query} startId={props.startId} />
  </div>
))

const MissingPage = View.make("MissingPage", {}, () => <p>Page not found.</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.on(faqRoute, FaqPage)],
      otherwise: MissingPage,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => (
  <main class="faq-page">
    <h1>Frequently asked questions</h1>
    {props.page}
  </main>
))
