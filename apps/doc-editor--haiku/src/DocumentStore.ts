import { BrowserKeyValueStore } from "@effect/platform-browser"
import { Layer, Schema } from "effect"
import { Store } from "spar"

export const Section = Schema.Struct({
  id: Schema.String,
  heading: Schema.String,
  body: Schema.String,
})
export type Section = Schema.Schema.Type<typeof Section>

export const Sections = Schema.Array(Section)

export const State = Schema.Struct({
  sections: Sections,
  nextId: Schema.Int,
  past: Schema.Array(Sections),
  future: Schema.Array(Sections),
})
export type State = Schema.Schema.Type<typeof State>

export const EditingId = Schema.NullOr(Schema.String)
export const AlertText = Schema.NullOr(Schema.String)
export const FocusRequest = Schema.NullOr(Schema.Struct({ id: Schema.String, n: Schema.Int }))

const initialState: State = {
  sections: [
    { id: "s1", heading: "Introduction", body: "This document describes the garden project." },
    { id: "s2", heading: "Planting", body: "Tomatoes go in the south bed in May." },
    { id: "s3", heading: "Watering", body: "Water the beds every second morning." },
  ],
  nextId: 4,
  past: [],
  future: [],
}

export const headingProblem = (
  heading: string,
  sections: ReadonlyArray<Section>,
  exceptId: string | null,
): string | null => {
  const trimmed = heading.trim()
  const taken = sections.some(
    (section) =>
      section.id !== exceptId && section.heading.toLowerCase() === trimmed.toLowerCase(),
  )
  if (trimmed === "") return "Heading is required"
  if (taken) return "Another section already has that heading"
  return null
}

const changed = (
  state: State,
  sections: ReadonlyArray<Section>,
  nextId: number,
): State => ({
  sections,
  nextId,
  past: [...state.past, state.sections],
  future: [],
})

const swapped = (sections: ReadonlyArray<Section>, low: number): ReadonlyArray<Section> => [
  ...sections.slice(0, low),
  ...sections.slice(low + 1, low + 2),
  ...sections.slice(low, low + 1),
  ...sections.slice(low + 2),
]

const added = Store.action(
  Schema.Struct({ heading: Schema.String, body: Schema.String }),
  (state: State, payload): State =>
    changed(
      state,
      [
        ...state.sections,
        { id: `s${state.nextId}`, heading: payload.heading, body: payload.body },
      ],
      state.nextId + 1,
    ),
)

const edited = Store.action(
  Schema.Struct({ id: Schema.String, heading: Schema.String, body: Schema.String }),
  (state: State, payload): State => {
    const current = state.sections.find((section) => section.id === payload.id)
    const unchanged =
      current === undefined ||
      (current.heading === payload.heading && current.body === payload.body)
    if (unchanged) return state
    return changed(
      state,
      state.sections.map((section) =>
        section.id === payload.id
          ? { ...section, heading: payload.heading, body: payload.body }
          : section,
      ),
      state.nextId,
    )
  },
)

const moved = Store.action(
  Schema.Struct({ id: Schema.String, by: Schema.Int }),
  (state: State, payload): State => {
    const index = state.sections.findIndex((section) => section.id === payload.id)
    const low = payload.by < 0 ? index - 1 : index
    const valid = index >= 0 && low >= 0 && low + 1 < state.sections.length
    if (!valid) return state
    return changed(state, swapped(state.sections, low), state.nextId)
  },
)

const deleted = Store.action(Schema.String, (state: State, id): State => {
  const exists = state.sections.some((section) => section.id === id)
  if (!exists) return state
  return changed(
    state,
    state.sections.filter((section) => section.id !== id),
    state.nextId,
  )
})

const undone = Store.action(Schema.Void, (state: State): State => {
  const previous = state.past.slice(-1)[0]
  if (previous === undefined) return state
  return {
    sections: previous,
    nextId: state.nextId,
    past: state.past.slice(0, -1),
    future: [state.sections, ...state.future],
  }
})

const redone = Store.action(Schema.Void, (state: State): State => {
  const next = state.future[0]
  if (next === undefined) return state
  return {
    sections: next,
    nextId: state.nextId,
    past: [...state.past, state.sections],
    future: state.future.slice(1),
  }
})

const historyCleared = Store.action(
  Schema.Void,
  (state: State): State => ({ ...state, past: [], future: [] }),
)

const sectionsSelector = Store.selector(Sections, (state: State) => state.sections)

const canUndo = Store.selector(Schema.Boolean, (state: State) => state.past.length > 0)

const canRedo = Store.selector(Schema.Boolean, (state: State) => state.future.length > 0)

export class DocumentStore extends Store.Tag<DocumentStore>()("doc-editor/Document", {
  state: State,
  initialState,
  actions: { added, edited, moved, deleted, undone, redone, historyCleared },
  selectors: { sections: sectionsSelector, canUndo, canRedo },
}) {}

export const documentLayer = Layer.orDie(
  Layer.provide(DocumentStore.layerDurable({}), BrowserKeyValueStore.layerLocalStorage),
)
