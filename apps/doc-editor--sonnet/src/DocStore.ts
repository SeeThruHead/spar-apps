import { Schema } from "effect"
import { Store } from "spar"
import { Section, Sections } from "./model.ts"

const State = Schema.Struct({
  sections: Sections,
  nextId: Schema.Int,
})

type State = typeof State.Type

const initialState: State = {
  sections: [
    { id: 1, heading: "Introduction", body: "This document describes the garden project." },
    { id: 2, heading: "Planting", body: "Tomatoes go in the south bed in May." },
    { id: 3, heading: "Watering", body: "Water the beds every second morning." },
  ],
  nextId: 4,
}

export class DocStore extends Store.Tag<DocStore>()("editor/DocStore", {
  state: State,
  initialState,
  actions: {
    added: Store.action(
      Schema.Struct({ heading: Schema.String, body: Schema.String }),
      (state: State, { heading, body }): State => ({
        sections: [...state.sections, { id: state.nextId, heading, body }],
        nextId: state.nextId + 1,
      }),
    ),
    replaced: Store.action(
      Schema.Struct({ sections: Sections }),
      (state: State, { sections }): State => ({ ...state, sections }),
    ),
  },
  selectors: {
    sections: Store.selector(Schema.Array(Section), (state: State) => state.sections),
  },
}) {}
