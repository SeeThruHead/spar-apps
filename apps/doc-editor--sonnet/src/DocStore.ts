import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Section, Sections, problemWith, startingSections, swapped } from "./domain.ts"
import { SavedStore } from "./SavedStore.ts"

const Edit = Schema.Struct({ id: Schema.Int, heading: Schema.String, body: Schema.String })

const State = Schema.Struct({
  sections: Sections,
  nextId: Schema.Int,
  past: Schema.Array(Sections),
  future: Schema.Array(Sections),
  editing: Schema.NullOr(Edit),
  editError: Schema.String,
  addHeading: Schema.String,
  addBody: Schema.String,
  addError: Schema.String,
  focusRegion: Schema.Int,
  focusEdit: Schema.Int,
})

type State = typeof State.Type

const initialState: State = {
  sections: startingSections,
  nextId: 4,
  past: [],
  future: [],
  editing: null,
  editError: "",
  addHeading: "",
  addBody: "",
  addError: "",
  focusRegion: 0,
  focusEdit: 0,
}

const changed = (state: State, sections: ReadonlyArray<Section>): State => ({
  ...state,
  sections,
  past: [...state.past, state.sections],
  future: [],
})

const loaded = (state: State, sections: ReadonlyArray<Section>): State => ({
  ...state,
  sections,
  nextId: sections.reduce((top, section) => Math.max(top, section.id), 0) + 1,
  past: [],
  future: [],
})

const added = (state: State): State => {
  const heading = state.addHeading.trim()
  const reason = problemWith(state.sections, heading, 0)

  if (reason !== "") return { ...state, addError: reason }

  return {
    ...changed(state, [
      ...state.sections,
      { id: state.nextId, heading, body: state.addBody },
    ]),
    nextId: state.nextId + 1,
    addHeading: "",
    addBody: "",
    addError: "",
  }
}

const editStarted = (state: State, id: number): State => {
  const found = state.sections.find((section) => section.id === id)

  if (found === undefined) return state

  return {
    ...state,
    editing: { id, heading: found.heading, body: found.body },
    editError: "",
  }
}

const editTyped = (state: State, change: { readonly heading?: string; readonly body?: string }): State => {
  const edit = state.editing

  if (edit === null) return state

  return {
    ...state,
    editing: {
      id: edit.id,
      heading: change.heading ?? edit.heading,
      body: change.body ?? edit.body,
    },
  }
}

const editCancelled = (state: State): State => ({
  ...state,
  editing: null,
  editError: "",
  focusEdit: state.editing === null ? 0 : state.editing.id,
})

const editSaved = (state: State): State => {
  const edit = state.editing

  if (edit === null) return state

  const heading = edit.heading.trim()
  const reason = problemWith(state.sections, heading, edit.id)

  if (reason !== "") return { ...state, editError: reason }

  const current = state.sections.find((section) => section.id === edit.id)
  const unchanged = current !== undefined && current.heading === heading && current.body === edit.body
  const closed: State = { ...state, editing: null, editError: "", focusEdit: edit.id }

  if (unchanged) return closed

  return changed(
    closed,
    state.sections.map((section) =>
      section.id === edit.id ? { ...section, heading, body: edit.body } : section,
    ),
  )
}

const moved = (state: State, { id, by }: { readonly id: number; readonly by: number }): State => {
  const sections = swapped(state.sections, id, by)

  return sections === state.sections ? state : changed(state, sections)
}

const deleted = (state: State, id: number): State => {
  const closed: State =
    state.editing !== null && state.editing.id === id
      ? { ...state, editing: null, editError: "" }
      : state

  return changed(
    closed,
    state.sections.filter((section) => section.id !== id),
  )
}

const undone = (state: State): State => {
  const previous = state.past.at(-1)

  if (previous === undefined) return state

  return {
    ...state,
    sections: previous,
    past: state.past.slice(0, -1),
    future: [...state.future, state.sections],
    editing: null,
    editError: "",
  }
}

const redone = (state: State): State => {
  const next = state.future.at(-1)

  if (next === undefined) return state

  return {
    ...state,
    sections: next,
    past: [...state.past, state.sections],
    future: state.future.slice(0, -1),
    editing: null,
    editError: "",
  }
}

export class DocStore extends Store.Tag<DocStore>()("doc/Doc", {
  state: State,
  initialState,
  actions: {
    loaded: Store.action(Sections, loaded),
    addHeadingTyped: Store.action(Schema.String, (state: State, addHeading: string): State => ({
      ...state,
      addHeading,
    })),
    addBodyTyped: Store.action(Schema.String, (state: State, addBody: string): State => ({
      ...state,
      addBody,
    })),
    added: Store.action(Schema.Void, added),
    editStarted: Store.action(Schema.Int, editStarted),
    editHeadingTyped: Store.action(Schema.String, (state: State, heading: string): State =>
      editTyped(state, { heading }),
    ),
    editBodyTyped: Store.action(Schema.String, (state: State, body: string): State =>
      editTyped(state, { body }),
    ),
    editCancelled: Store.action(Schema.Void, editCancelled),
    editSaved: Store.action(Schema.Void, editSaved),
    moved: Store.action(Schema.Struct({ id: Schema.Int, by: Schema.Int }), moved),
    deleted: Store.action(Schema.Int, deleted),
    undone: Store.action(Schema.Void, undone),
    redone: Store.action(Schema.Void, redone),
    regionFocusRequested: Store.action(Schema.Int, (state: State, focusRegion: number): State => ({
      ...state,
      focusRegion,
    })),
    regionFocusCleared: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      focusRegion: 0,
    })),
    editFocusCleared: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      focusEdit: 0,
    })),
  },
  selectors: {
    sections: Store.selector(Sections, (state: State) => state.sections),
    count: Store.selector(Schema.String, (state: State) => String(state.sections.length)),
    canUndo: Store.selector(Schema.Boolean, (state: State) => state.past.length > 0),
    canRedo: Store.selector(Schema.Boolean, (state: State) => state.future.length > 0),
    editingId: Store.selector(Schema.Int, (state: State) =>
      state.editing === null ? 0 : state.editing.id,
    ),
    editHeading: Store.selector(Schema.String, (state: State) =>
      state.editing === null ? "" : state.editing.heading,
    ),
    editBody: Store.selector(Schema.String, (state: State) =>
      state.editing === null ? "" : state.editing.body,
    ),
    editError: Store.selector(Schema.String, (state: State) => state.editError),
    addHeading: Store.selector(Schema.String, (state: State) => state.addHeading),
    addBody: Store.selector(Schema.String, (state: State) => state.addBody),
    addError: Store.selector(Schema.String, (state: State) => state.addError),
    focusRegion: Store.selector(Schema.Int, (state: State) => state.focusRegion),
    focusEdit: Store.selector(Schema.Int, (state: State) => state.focusEdit),
  },
}) {}

const persist = Effect.fnUntraced(function* (_payload: unknown, state: State) {
  const saved = yield* SavedStore

  yield* saved.commands.saved(state.sections)
})

export const persistence = [
  Store.after(DocStore.actions.added, persist),
  Store.after(DocStore.actions.editSaved, persist),
  Store.after(DocStore.actions.moved, persist),
  Store.after(DocStore.actions.deleted, persist),
  Store.after(DocStore.actions.undone, persist),
  Store.after(DocStore.actions.redone, persist),
]
