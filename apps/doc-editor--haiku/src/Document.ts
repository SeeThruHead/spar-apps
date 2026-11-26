import { Schema } from "effect"
import { Store } from "spar"

export const Section = Schema.Struct({
  id: Schema.Int,
  heading: Schema.String,
  body: Schema.String,
})

export type Section = typeof Section.Type

const Draft = Schema.Struct({
  heading: Schema.String,
  body: Schema.String,
})

const Edit = Schema.Struct({
  id: Schema.Int,
  heading: Schema.String,
  body: Schema.String,
})

const Snapshot = Schema.Array(Section)

const DocState = Schema.Struct({
  sections: Schema.Array(Section),
})

type DocState = typeof DocState.Type

const HistoryState = Schema.Struct({
  past: Schema.Array(Snapshot),
  future: Schema.Array(Snapshot),
})

type HistoryState = typeof HistoryState.Type

const starting: DocState = {
  sections: [
    { id: 1, heading: "Introduction", body: "This document describes the garden project." },
    { id: 2, heading: "Planting", body: "Tomatoes go in the south bed in May." },
    { id: 3, heading: "Watering", body: "Water the beds every second morning." },
  ],
}

const nextId = (sections: ReadonlyArray<Section>): number =>
  sections.reduce((largest, section) => Math.max(largest, section.id), 0) + 1

const moved = (
  sections: ReadonlyArray<Section>,
  id: number,
  offset: number,
): ReadonlyArray<Section> => {
  const index = sections.findIndex((section) => section.id === id)
  const target = index + offset
  const self = index < 0 ? undefined : sections.at(index)
  const other = target < 0 ? undefined : sections.at(target)
  return self === undefined || other === undefined
    ? sections
    : sections.map((section, i) => (i === index ? other : i === target ? self : section))
}

export const headingProblem = (
  sections: ReadonlyArray<Section>,
  heading: string,
  ownId: number | null,
): string | null => {
  const trimmed = heading.trim()
  if (trimmed === "") return "Heading is required"
  const taken = sections.some(
    (section) => section.id !== ownId && section.heading.toLowerCase() === trimmed.toLowerCase(),
  )
  if (taken) return "Another section already has that heading"
  return null
}

export class DocStore extends Store.Tag<DocStore>()("doc-editor/Document", {
  state: DocState,
  initialState: starting,
  savedAs: "doc-editor.document.v1",
  actions: {
    added: Store.action(Draft, (state: DocState, draft): DocState => ({
      sections: [
        ...state.sections,
        { id: nextId(state.sections), heading: draft.heading, body: draft.body },
      ],
    })),
    saved: Store.action(Edit, (state: DocState, edit): DocState => ({
      sections: state.sections.map((section) =>
        section.id === edit.id ? { ...section, heading: edit.heading, body: edit.body } : section,
      ),
    })),
    movedUp: Store.action(Schema.Int, (state: DocState, id): DocState => ({
      sections: moved(state.sections, id, -1),
    })),
    movedDown: Store.action(Schema.Int, (state: DocState, id): DocState => ({
      sections: moved(state.sections, id, 1),
    })),
    deleted: Store.action(Schema.Int, (state: DocState, id): DocState => ({
      sections: state.sections.filter((section) => section.id !== id),
    })),
    restored: Store.action(Snapshot, (_state: DocState, sections): DocState => ({ sections })),
  },
  selectors: {
    sections: Store.selector(Schema.Array(Section), (state: DocState) => state.sections),
    count: Store.selector(Schema.Int, (state: DocState) => state.sections.length),
  },
}) {}

export class HistoryStore extends Store.Tag<HistoryStore>()("doc-editor/History", {
  state: HistoryState,
  initialState: { past: [], future: [] },
  actions: {
    recorded: Store.action(Snapshot, (state: HistoryState, before): HistoryState => ({
      past: [...state.past, before],
      future: [],
    })),
    undone: Store.action(Snapshot, (state: HistoryState, current): HistoryState => ({
      past: state.past.slice(0, -1),
      future: [current, ...state.future],
    })),
    redone: Store.action(Snapshot, (state: HistoryState, current): HistoryState => ({
      past: [...state.past, current],
      future: state.future.slice(1),
    })),
  },
  selectors: {
    canUndo: Store.selector(Schema.Boolean, (state: HistoryState) => state.past.length > 0),
    canRedo: Store.selector(Schema.Boolean, (state: HistoryState) => state.future.length > 0),
  },
}) {}
