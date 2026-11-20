import { Schema } from "effect"
import { Store } from "spar"
import { Change, Note, startingNotes } from "./domain.ts"

const State = Schema.Struct({
  notes: Schema.Array(Note),
  nextNumber: Schema.Int,
  changeNumber: Schema.Int,
  queue: Schema.Array(Change),
})

type State = typeof State.Type

const initialState: State = {
  notes: startingNotes,
  nextNumber: 3,
  changeNumber: 1,
  queue: [],
}

const recorded = (
  state: State,
  kind: "save" | "delete",
  note: Note,
): ReadonlyArray<Change> => [
  ...state.queue,
  { key: `change-${state.changeNumber}`, kind, id: note.id, title: note.title, body: note.body },
]

export class NotesStore extends Store.Tag<NotesStore>()("offline/NotesStore", {
  state: State,
  initialState,
  actions: {
    added: Store.action(
      Schema.Struct({ title: Schema.String, body: Schema.String }),
      (state: State, { title, body }): State => {
        const note: Note = { id: `n${state.nextNumber}`, title, body }

        return {
          notes: [...state.notes, note],
          nextNumber: state.nextNumber + 1,
          changeNumber: state.changeNumber + 1,
          queue: recorded(state, "save", note),
        }
      },
    ),
    saved: Store.action(
      Schema.Struct({ id: Schema.String, title: Schema.String, body: Schema.String }),
      (state: State, { id, title, body }): State => {
        const found = state.notes.find((note) => note.id === id)

        if (found === undefined || (found.title === title && found.body === body)) return state

        const note: Note = { id, title, body }

        return {
          ...state,
          notes: state.notes.map((other) => (other.id === id ? note : other)),
          changeNumber: state.changeNumber + 1,
          queue: recorded(state, "save", note),
        }
      },
    ),
    deleted: Store.action(
      Schema.Struct({ id: Schema.String }),
      (state: State, { id }): State => {
        const found = state.notes.find((note) => note.id === id)

        if (found === undefined) return state

        return {
          ...state,
          notes: state.notes.filter((other) => other.id !== id),
          changeNumber: state.changeNumber + 1,
          queue: recorded(state, "delete", found),
        }
      },
    ),
    sent: Store.action(
      Schema.Struct({ key: Schema.String }),
      (state: State, { key }): State => ({
        ...state,
        queue: state.queue.filter((change) => change.key !== key),
      }),
    ),
  },
  selectors: {
    notes: Store.selector(Schema.Array(Note), (state: State) => state.notes),
    queue: Store.selector(Schema.Array(Change), (state: State) => state.queue),
    waiting: Store.selector(Schema.Int, (state: State) => state.queue.length),
  },
}) {}

export const NotesStoreLive = NotesStore.layerDurable({})
