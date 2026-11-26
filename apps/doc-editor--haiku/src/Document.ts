import { Schema } from "effect"
import { Store } from "spar"

export const Section = Schema.Struct({
  id: Schema.String,
  heading: Schema.String,
  body: Schema.String,
})

export type Section = typeof Section.Type

export const Row = Schema.Struct({
  id: Schema.String,
  heading: Schema.String,
  body: Schema.String,
  first: Schema.Boolean,
  last: Schema.Boolean,
})

export type Row = typeof Row.Type

const Doc = Schema.Struct({
  sections: Schema.Array(Section),
  nextNumber: Schema.Int,
  past: Schema.Array(Schema.Array(Section)),
  future: Schema.Array(Schema.Array(Section)),
})

type Doc = typeof Doc.Type

const initialState: Doc = {
  sections: [
    { id: "section-1", heading: "Introduction", body: "This document describes the garden project." },
    { id: "section-2", heading: "Planting", body: "Tomatoes go in the south bed in May." },
    { id: "section-3", heading: "Watering", body: "Water the beds every second morning." },
  ],
  nextNumber: 4,
  past: [],
  future: [],
}

const same = (left: ReadonlyArray<Section>, right: ReadonlyArray<Section>): boolean =>
  left.length === right.length &&
  left.every((section, index) => {
    const other = right[index]
    return (
      other !== undefined &&
      other.id === section.id &&
      other.heading === section.heading &&
      other.body === section.body
    )
  })

const recorded = (state: Doc, sections: ReadonlyArray<Section>): Doc =>
  same(state.sections, sections)
    ? state
    : { ...state, sections, past: [...state.past, state.sections], future: [] }

const movedBy = (list: ReadonlyArray<Section>, id: string, by: number): ReadonlyArray<Section> => {
  const index = list.findIndex((section) => section.id === id)
  const target = index + by
  return index < 0 || target < 0 || target >= list.length
    ? list
    : list.map((section, at) => list.at(at === index ? target : at === target ? index : at) ?? section)
}

const undone = (state: Doc): Doc => {
  const last = state.past.at(-1)
  return last === undefined
    ? state
    : {
        ...state,
        sections: last,
        past: state.past.slice(0, -1),
        future: [state.sections, ...state.future],
      }
}

const redone = (state: Doc): Doc => {
  const next = state.future.at(0)
  return next === undefined
    ? state
    : {
        ...state,
        sections: next,
        past: [...state.past, state.sections],
        future: state.future.slice(1),
      }
}

export const problemOf = (
  sections: ReadonlyArray<Section>,
  heading: string,
  ownId: string,
): string => {
  const trimmed = heading.trim().toLowerCase()
  return trimmed === ""
    ? "Heading is required"
    : sections.some((section) => section.id !== ownId && section.heading.toLowerCase() === trimmed)
      ? "Another section already has that heading"
      : ""
}

export const rowsOf = (sections: ReadonlyArray<Section>): ReadonlyArray<Row> =>
  sections.map((section, index) => ({
    id: section.id,
    heading: section.heading,
    body: section.body,
    first: index === 0,
    last: index === sections.length - 1,
  }))

export class DocStore extends Store.Tag<DocStore>()("doc-editor/Document", {
  state: Doc,
  initialState,
  actions: {
    added: Store.action(
      Schema.Struct({ heading: Schema.String, body: Schema.String }),
      (state: Doc, { heading, body }): Doc =>
        recorded({ ...state, nextNumber: state.nextNumber + 1 }, [
          ...state.sections,
          { id: `section-${state.nextNumber}`, heading, body },
        ]),
    ),
    saved: Store.action(
      Schema.Struct({ id: Schema.String, heading: Schema.String, body: Schema.String }),
      (state: Doc, { id, heading, body }): Doc =>
        recorded(
          state,
          state.sections.map((section) =>
            section.id === id ? { id, heading, body } : section,
          ),
        ),
    ),
    moved: Store.action(
      Schema.Struct({ id: Schema.String, by: Schema.Int }),
      (state: Doc, { id, by }): Doc => recorded(state, movedBy(state.sections, id, by)),
    ),
    deleted: Store.action(
      Schema.Struct({ id: Schema.String }),
      (state: Doc, { id }): Doc =>
        recorded(
          state,
          state.sections.filter((section) => section.id !== id),
        ),
    ),
    undone: Store.action(Schema.Void, (state: Doc): Doc => undone(state)),
    redone: Store.action(Schema.Void, (state: Doc): Doc => redone(state)),
    historyCleared: Store.action(
      Schema.Void,
      (state: Doc): Doc => ({ ...state, past: [], future: [] }),
    ),
  },
  selectors: {
    sections: Store.selector(Schema.Array(Section), (state: Doc) => state.sections),
    count: Store.selector(Schema.Int, (state: Doc) => state.sections.length),
    canUndo: Store.selector(Schema.Boolean, (state: Doc) => state.past.length > 0),
    canRedo: Store.selector(Schema.Boolean, (state: Doc) => state.future.length > 0),
  },
}) {}
