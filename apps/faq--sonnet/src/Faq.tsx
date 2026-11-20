import { Duration, Effect, Schema } from "effect"
import {
  For,
  Handle,
  Props,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withHandlers,
  withProps,
  withStore,
} from "spar"
import { FaqStore, linkedId } from "./FaqStore.ts"
import { FaqGroup, filterGroups, questionById, segmentsOf, total } from "./faq.ts"

const withBox = () => Effect.map(Handle.make, (box) => ({ box }))

const scrollWhenLinked = (props: { readonly id: string; readonly box: Handle.Handle }) =>
  props.id === linkedId
    ? Effect.andThen(Effect.sleep(Duration.millis(100)), Handle.scrollIntoView(props.box))
    : Effect.void

const Item = compose(
  withProps({ id: Schema.String, term: Props.Reactive(Schema.String) }),
  withStore(FaqStore, (store) => ({
    openIds: store.select.open,
    toggle: store.commands.toggled,
  })),
  withHandlers((props) => ({
    title: questionById(props.id).question,
    answer: questionById(props.id).answer,
    href: `/?q=${props.id}`,
    segments: Reactive.map(props.term, (term) =>
      segmentsOf(questionById(props.id).question, term),
    ),
    open: Reactive.map(props.openIds, (ids) => ids.includes(props.id)),
    closed: Reactive.map(props.openIds, (ids) => !ids.includes(props.id)),
    onToggle: props.toggle(props.id),
  })),
  withBox,
  withEffect(scrollWhenLinked),
)((props) => (
  <li class="item" ref={props.box}>
    <h3>
      <button type="button" aria-expanded={props.open} onClick={props.onToggle}>
        <For each={props.segments} by={(segment) => segment.key}>
          {(segment) => (
            <span>
              <Show when={Reactive.map(segment, (now) => now.hit)}>
                <mark>{Reactive.map(segment, (now) => now.text)}</mark>
              </Show>
              <Show when={Reactive.map(segment, (now) => !now.hit)}>
                <span>{Reactive.map(segment, (now) => now.text)}</span>
              </Show>
            </span>
          )}
        </For>
      </button>
    </h3>
    <div role="region" aria-label={props.title} hidden={props.closed}>
      <p>{props.answer}</p>
      <a href={props.href}>Link to this question</a>
    </div>
  </li>
))

const GroupSection = compose(
  withProps({ group: Props.Reactive(FaqGroup), term: Props.Reactive(Schema.String) }),
  withHandlers((props) => ({
    name: Reactive.map(props.group, (group) => group.name),
    questions: Reactive.map(props.group, (group) => group.questions),
  })),
)((props) => (
  <section class="group" aria-label={props.name}>
    <h2>{props.name}</h2>
    <ul>
      <For each={props.questions} by={(question) => question.id}>
        {(_question, key) => <Item id={key} term={props.term} />}
      </For>
    </ul>
  </section>
))

const withSearch = Effect.fnUntraced(function* () {
  const search = yield* UiState.make("search", Schema.String, "")
  const shown = Reactive.map(search, filterGroups)

  return {
    search,
    shown,
    term: Reactive.map(search, (typed) => typed.trim()),
    summary: Reactive.map(
      shown,
      (groups) =>
        `Showing ${groups.reduce((sum, group) => sum + group.questions.length, 0)} of ${total} questions`,
    ),
    none: Reactive.map(shown, (groups) => groups.length === 0),
    onSearch: (typed: string) => UiState.set(search, typed),
  }
})

export const FaqPage = compose(withSearch)((props) => (
  <main>
    <h1>Frequently asked questions</h1>
    <input
      type="search"
      role="searchbox"
      aria-label="Search questions"
      value={props.search}
      onInput={(event) => props.onSearch(event.currentTarget.value)}
    />
    <p role="status" aria-label="Match count">
      {props.summary}
    </p>
    <Show when={props.none}>
      <p>No questions match your search.</p>
    </Show>
    <For each={props.shown} by={(group) => group.name}>
      {(group) => <GroupSection group={group} term={props.term} />}
    </For>
  </main>
))
