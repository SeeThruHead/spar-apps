import { Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({ notes: Schema.Array(Schema.String) })

type State = typeof State.Type

const initialState: State = { notes: ["Buy milk", "Call the dentist"] }

const maxLength = 80

const problemOf = (state: State, raw: string): string | null => {
  const text = raw.trim()

  if (text.length === 0) return "Note cannot be empty"
  if (text.length > maxLength) return "Note must be 80 characters or fewer"

  return state.notes.includes(text) ? "That note is already on the list" : null
}

export class NotesStore extends Store.Tag<NotesStore>()("notes/Notes", {
  state: State,
  initialState,
  actions: {
    added: Store.action(
      Schema.String,
      (state: State, raw: string): State => {
        const text = raw.trim()

        return state.notes.includes(text) ? state : { notes: [...state.notes, text] }
      },
      problemOf,
    ),
    deleted: Store.action(
      Schema.String,
      (state: State, text: string): State => ({
        notes: state.notes.filter((note) => note !== text),
      }),
    ),
  },
  selectors: {
    notes: Store.selector(Schema.Array(Schema.String), (state: State) => state.notes),
    count: Store.selector(Schema.Finite, (state: State) => state.notes.length),
    empty: Store.selector(Schema.Boolean, (state: State) => state.notes.length === 0),
  },
}) {}
