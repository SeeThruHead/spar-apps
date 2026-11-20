import { Schema } from "effect"
import { Store } from "spar"

export const Section = Schema.Struct({
  id: Schema.String,
  heading: Schema.String,
  body: Schema.String,
})

export type Section = typeof Section.Type

export const Sections = Schema.Array(Section)

export type Sections = typeof Sections.Type

const History = Schema.Struct({
  past: Schema.Array(Sections),
  future: Schema.Array(Sections),
})

export type History = typeof History.Type

const starting: Sections = [
  { id: "introduction", heading: "Introduction", body: "This document describes the garden project." },
  { id: "planting", heading: "Planting", body: "Tomatoes go in the south bed in May." },
  { id: "watering", heading: "Watering", body: "Water the beds every second morning." },
]

const emptyHistory: History = { past: [], future: [] }

const moveBy = (state: Sections, id: string, by: number): Sections => {
  const index = state.findIndex((found) => found.id === id)
  const current = state.find((found) => found.id === id)
  const neighbour = state.find((_found, position) => position === index + by)
  if (current === undefined || neighbour === undefined) return state
  return state.map((found) =>
    found.id === id ? neighbour : found.id === neighbour.id ? current : found,
  )
}

export const problemFor = (
  list: Sections,
  heading: string,
  self: string | null,
): string | null => {
  const key = heading.toLowerCase()
  if (heading.length === 0) return "Heading is required"
  const taken = list.some((section) => section.id !== self && section.heading.toLowerCase() === key)
  return taken ? "Another section already has that heading" : null
}

export class DocStore extends Store.Tag<DocStore>()("doc-editor/DocStore", {
  state: Sections,
  initialState: starting,
  actions: {
    added: Store.action(Section, (state: Sections, section: Section): Sections => [
      ...state,
      section,
    ]),
    saved: Store.action(Section, (state: Sections, next: Section): Sections =>
      state.map((found) => (found.id === next.id ? next : found)),
    ),
    moved: Store.action(
      Schema.Struct({ id: Schema.String, by: Schema.Finite }),
      (state: Sections, { id, by }): Sections => moveBy(state, id, by),
    ),
    deleted: Store.action(
      Schema.Struct({ id: Schema.String }),
      (state: Sections, { id }): Sections => state.filter((found) => found.id !== id),
    ),
    restored: Store.action(Sections, (_state: Sections, next: Sections): Sections => next),
  },
  selectors: {
    sections: Store.selector(Sections, (state: Sections) => state),
  },
}) {}

export class HistoryStore extends Store.Tag<HistoryStore>()("doc-editor/HistoryStore", {
  state: History,
  initialState: emptyHistory,
  actions: {
    recorded: Store.action(Sections, (state: History, before: Sections): History => ({
      past: [...state.past, before],
      future: [],
    })),
    undone: Store.action(Sections, (state: History, current: Sections): History => ({
      past: state.past.slice(0, -1),
      future: [current, ...state.future],
    })),
    redone: Store.action(Sections, (state: History, current: Sections): History => ({
      past: [...state.past, current],
      future: state.future.slice(1),
    })),
  },
  selectors: {
    past: Store.selector(Schema.Array(Sections), (state: History) => state.past),
    future: Store.selector(Schema.Array(Sections), (state: History) => state.future),
  },
}) {}
