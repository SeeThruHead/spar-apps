import { Effect, Schema } from "effect"
import { Reactive, Store } from "spar"

export const Section = Schema.Struct({
  id: Schema.Int,
  heading: Schema.String,
  body: Schema.String,
})

export type Section = typeof Section.Type

export const Sections = Schema.Array(Section)

export type Snapshot = ReadonlyArray<Section>

export const DocumentState = Schema.Struct({ sections: Sections })

export type DocumentState = typeof DocumentState.Type

export const SectionFields = Schema.Struct({
  heading: Schema.String,
  body: Schema.String,
})

export const HistoryState = Schema.Struct({
  past: Schema.Array(Sections),
  future: Schema.Array(Sections),
})

export type HistoryState = typeof HistoryState.Type

const starting: DocumentState = {
  sections: [
    { id: 1, heading: "Introduction", body: "This document describes the garden project." },
    { id: 2, heading: "Planting", body: "Tomatoes go in the south bed in May." },
    { id: 3, heading: "Watering", body: "Water the beds every second morning." },
  ],
}

const nextId = (sections: Snapshot): number =>
  sections.reduce((highest, section) => Math.max(highest, section.id), 0) + 1

const moved = (sections: Snapshot, id: number, by: number): Snapshot => {
  const index = sections.findIndex((section) => section.id === id)
  const other = index + by
  const here = sections.at(index)
  const there = sections.at(other)
  if (index < 0 || other < 0 || here === undefined || there === undefined) return sections
  return sections.map((section, at) => (at === index ? there : at === other ? here : section))
}

export const problemOf = (
  sections: Snapshot,
  heading: string,
  ownId: number | null,
): string | null => {
  if (heading.length === 0) return "Heading is required"
  const taken = sections.some(
    (section) => section.id !== ownId && section.heading.toLowerCase() === heading.toLowerCase(),
  )
  return taken ? "Another section already has that heading" : null
}

export const asChange = (
  sections: Reactive.Reactive<Snapshot>,
  record: (before: Snapshot) => Effect.Effect<void>,
  action: Effect.Effect<void>,
): Effect.Effect<void> =>
  Effect.gen(function* () {
    const before = yield* sections.get
    yield* record(before)
    yield* action
  })

export class DocStore extends Store.Tag<DocStore>()("doc/Document", {
  state: DocumentState,
  initialState: starting,
  actions: {
    added: Store.action(
      Schema.Struct({ heading: Schema.String, body: Schema.String }),
      (state: DocumentState, { heading, body }): DocumentState => ({
        sections: [...state.sections, { id: nextId(state.sections), heading, body }],
      }),
    ),
    edited: Store.action(
      Schema.Struct({ id: Schema.Int, heading: Schema.String, body: Schema.String }),
      (state: DocumentState, change): DocumentState => ({
        sections: state.sections.map((section) =>
          section.id === change.id
            ? { ...section, heading: change.heading, body: change.body }
            : section,
        ),
      }),
    ),
    moved: Store.action(
      Schema.Struct({ id: Schema.Int, by: Schema.Int }),
      (state: DocumentState, { id, by }): DocumentState => ({
        sections: moved(state.sections, id, by),
      }),
    ),
    deleted: Store.action(
      Schema.Struct({ id: Schema.Int }),
      (state: DocumentState, { id }): DocumentState => ({
        sections: state.sections.filter((section) => section.id !== id),
      }),
    ),
    restored: Store.action(
      Sections,
      (_state: DocumentState, sections): DocumentState => ({ sections }),
    ),
  },
  selectors: {
    sections: Store.selector(Sections, (state: DocumentState) => state.sections),
    count: Store.selector(Schema.Int, (state: DocumentState) => state.sections.length),
  },
}) {}

export class HistoryStore extends Store.Tag<HistoryStore>()("doc/History", {
  state: HistoryState,
  initialState: { past: [], future: [] },
  actions: {
    recorded: Store.action(
      Sections,
      (state: HistoryState, before): HistoryState => ({
        past: [...state.past, before],
        future: [],
      }),
    ),
    undone: Store.action(
      Sections,
      (state: HistoryState, current): HistoryState => ({
        past: state.past.slice(0, -1),
        future: [...state.future, current],
      }),
    ),
    redone: Store.action(
      Sections,
      (state: HistoryState, current): HistoryState => ({
        past: [...state.past, current],
        future: state.future.slice(0, -1),
      }),
    ),
  },
  selectors: {
    past: Store.selector(Schema.Array(Sections), (state: HistoryState) => state.past),
    future: Store.selector(Schema.Array(Sections), (state: HistoryState) => state.future),
  },
}) {}
