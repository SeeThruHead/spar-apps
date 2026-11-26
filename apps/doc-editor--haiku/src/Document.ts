import { Schema } from "effect"
import { Store } from "spar"

export const Section = Schema.Struct({
  id: Schema.Int,
  heading: Schema.String,
  body: Schema.String,
})

export type Section = typeof Section.Type

export const Listed = Schema.Struct({
  id: Schema.Int,
  heading: Schema.String,
  body: Schema.String,
  first: Schema.Boolean,
  last: Schema.Boolean,
})

export type Listed = typeof Listed.Type

const DocState = Schema.Struct({
  sections: Schema.Array(Section),
  nextId: Schema.Int,
})

type DocState = typeof DocState.Type

const starting: DocState = {
  sections: [
    { id: 1, heading: "Introduction", body: "This document describes the garden project." },
    { id: 2, heading: "Planting", body: "Tomatoes go in the south bed in May." },
    { id: 3, heading: "Watering", body: "Water the beds every second morning." },
  ],
  nextId: 4,
}

const swapped = (
  sections: ReadonlyArray<Section>,
  id: number,
  delta: number,
): ReadonlyArray<Section> => {
  const index = sections.findIndex((section) => section.id === id)
  const target = index + delta
  if (index < 0 || target < 0 || target >= sections.length) return sections
  const low = Math.min(index, target)
  const high = Math.max(index, target)
  return [
    ...sections.slice(0, low),
    ...[...sections.slice(low, high + 1)].reverse(),
    ...sections.slice(high + 1),
  ]
}

export class DocStore extends Store.Tag<DocStore>()("doc-editor/Document", {
  state: DocState,
  initialState: starting,
  savedAs: "doc-editor.v1",
  actions: {
    added: Store.action(
      Schema.Struct({ heading: Schema.String, body: Schema.String }),
      (state: DocState, input): DocState => ({
        sections: [...state.sections, { id: state.nextId, heading: input.heading, body: input.body }],
        nextId: state.nextId + 1,
      }),
    ),
    edited: Store.action(
      Schema.Struct({ id: Schema.Int, heading: Schema.String, body: Schema.String }),
      (state: DocState, input): DocState => ({
        ...state,
        sections: state.sections.map((section) =>
          section.id === input.id
            ? { ...section, heading: input.heading, body: input.body }
            : section,
        ),
      }),
    ),
    moved: Store.action(
      Schema.Struct({ id: Schema.Int, delta: Schema.Int }),
      (state: DocState, input): DocState => ({
        ...state,
        sections: swapped(state.sections, input.id, input.delta),
      }),
    ),
    deleted: Store.action(Schema.Int, (state: DocState, id: number): DocState => ({
      ...state,
      sections: state.sections.filter((section) => section.id !== id),
    })),
    restored: Store.action(
      Schema.Array(Section),
      (state: DocState, sections): DocState => ({ ...state, sections }),
    ),
  },
  selectors: {
    sections: Store.selector(Schema.Array(Section), (state: DocState) => state.sections),
    count: Store.selector(Schema.Int, (state: DocState) => state.sections.length),
    rows: Store.selector(Schema.Array(Listed), (state: DocState) =>
      state.sections.map((section, index) => ({
        ...section,
        first: index === 0,
        last: index === state.sections.length - 1,
      })),
    ),
  },
}) {}

const Snapshots = Schema.Array(Schema.Array(Section))

const HistoryState = Schema.Struct({
  past: Snapshots,
  future: Snapshots,
})

type HistoryState = typeof HistoryState.Type

const noHistory: HistoryState = { past: [], future: [] }

export class HistoryStore extends Store.Tag<HistoryStore>()("doc-editor/History", {
  state: HistoryState,
  initialState: noHistory,
  actions: {
    recorded: Store.action(
      Schema.Array(Section),
      (state: HistoryState, before): HistoryState => ({
        past: [...state.past, before],
        future: [],
      }),
    ),
    undone: Store.action(
      Schema.Array(Section),
      (state: HistoryState, current): HistoryState => ({
        past: state.past.slice(0, -1),
        future: [current, ...state.future],
      }),
    ),
    redone: Store.action(
      Schema.Array(Section),
      (state: HistoryState, current): HistoryState => ({
        past: [...state.past, current],
        future: state.future.slice(1),
      }),
    ),
  },
  selectors: {
    canUndo: Store.selector(Schema.Boolean, (state: HistoryState) => state.past.length > 0),
    canRedo: Store.selector(Schema.Boolean, (state: HistoryState) => state.future.length > 0),
  },
}) {}
