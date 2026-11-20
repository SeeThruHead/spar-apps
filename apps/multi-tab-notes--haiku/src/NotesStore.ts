import { Layer, Schema } from "effect"
import { KeyValueStore } from "effect/persistence"
import { Store, Tabs } from "spar"

const State = Schema.Struct({ notes: Schema.Array(Schema.String) })

type State = typeof State.Type

const initialState: State = { notes: ["Buy milk", "Call the dentist"] }

export class NotesStore extends Store.Tag<NotesStore>()("multi-tab-notes/Notes", {
  state: State,
  initialState,
  actions: {
    added: Store.action(
      Schema.String,
      (state: State, text: string): State => ({ notes: [...state.notes, text] }),
      (state: State, text: string) =>
        state.notes.includes(text) ? "That note is already on the list" : null,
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
  },
}) {}

export const layer = NotesStore.layerDurable({}).pipe(
  Layer.provide(Tabs.layerBrowser),
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
