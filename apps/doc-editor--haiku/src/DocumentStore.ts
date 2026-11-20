import { Schema } from "effect"
import { Store } from "spar"

export const Section = Schema.Struct({
  id: Schema.Int,
  heading: Schema.String,
  body: Schema.String,
})

export type Section = typeof Section.Type

const Sections = Schema.Array(Section)

const State = Schema.Struct({
  sections: Sections,
  nextId: Schema.Int,
  past: Schema.Array(Sections),
  future: Schema.Array(Sections),
})

type State = typeof State.Type

const initialState: State = {
  sections: [
    { id: 1, heading: "Introduction", body: "This document describes the garden project." },
    { id: 2, heading: "Planting", body: "Tomatoes go in the south bed in May." },
    { id: 3, heading: "Watering", body: "Water the beds every second morning." },
  ],
  nextId: 4,
  past: [],
  future: [],
}

const recorded = (state: State, sections: ReadonlyArray<Section>, nextId: number): State => ({
  sections,
  nextId,
  past: [...state.past, state.sections],
  future: [],
})

const lastOf = (
  stack: ReadonlyArray<ReadonlyArray<Section>>,
  fallback: ReadonlyArray<Section>,
): ReadonlyArray<Section> => stack.reduce((_, each) => each, fallback)

const indexOf = (sections: ReadonlyArray<Section>, id: number): number =>
  sections.findIndex((section) => section.id === id)

const swapped = (
  sections: ReadonlyArray<Section>,
  at: number,
  to: number,
): ReadonlyArray<Section> =>
  sections.map((section, index) =>
    index === at ? (sections[to] ?? section) : index === to ? (sections[at] ?? section) : section,
  )

const cannotMove = (state: State, id: number, by: number): boolean => {
  const to = indexOf(state.sections, id) + by
  return to < 0 || to >= state.sections.length
}

export class DocumentStore extends Store.Tag<DocumentStore>()("doc-editor/Document", {
  state: State,
  initialState,
  actions: {
    added: Store.action(
      Schema.Struct({ heading: Schema.String, body: Schema.String }),
      (state: State, { heading, body }): State =>
        recorded(state, [...state.sections, { id: state.nextId, heading, body }], state.nextId + 1),
    ),
    edited: Store.action(
      Schema.Struct({ id: Schema.Int, heading: Schema.String, body: Schema.String }),
      (state: State, { id, heading, body }): State => {
        const before = state.sections.find((section) => section.id === id)
        return before === undefined || (before.heading === heading && before.body === body)
          ? state
          : recorded(
              state,
              state.sections.map((section) =>
                section.id === id ? { ...section, heading, body } : section,
              ),
              state.nextId,
            )
      },
    ),
    moved: Store.action(
      Schema.Struct({ id: Schema.Int, by: Schema.Int }),
      (state: State, { id, by }): State => {
        const at = indexOf(state.sections, id)
        return recorded(state, swapped(state.sections, at, at + by), state.nextId)
      },
      (state: State, { id, by }) =>
        cannotMove(state, id, by) ? "That section cannot move that way" : null,
    ),
    deleted: Store.action(
      Schema.Struct({ id: Schema.Int }),
      (state: State, { id }): State =>
        recorded(
          state,
          state.sections.filter((section) => section.id !== id),
          state.nextId,
        ),
    ),
    undone: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        sections: lastOf(state.past, state.sections),
        past: state.past.slice(0, -1),
        future: [...state.future, state.sections],
      }),
      (state: State) => (state.past.length === 0 ? "Nothing to undo" : null),
    ),
    redone: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        sections: lastOf(state.future, state.sections),
        past: [...state.past, state.sections],
        future: state.future.slice(0, -1),
      }),
      (state: State) => (state.future.length === 0 ? "Nothing to redo" : null),
    ),
    historyStarted: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, past: [], future: [] }),
    ),
  },
  selectors: {
    sections: Store.selector(Sections, (state: State) => state.sections),
    count: Store.selector(Schema.Int, (state: State) => state.sections.length),
    canUndo: Store.selector(Schema.Boolean, (state: State) => state.past.length > 0),
    canRedo: Store.selector(Schema.Boolean, (state: State) => state.future.length > 0),
  },
}) {}
