import { Schema } from "effect"
import { Store } from "spar"
import { Section, Sections } from "./Model.ts"

const State = Schema.Struct({
  sections: Sections,
  nextId: Schema.Int,
})

type State = typeof State.Type

const first: Section = {
  id: "s1",
  heading: "Introduction",
  body: "This document describes the garden project.",
}

const second: Section = {
  id: "s2",
  heading: "Planting",
  body: "Tomatoes go in the south bed in May.",
}

const third: Section = {
  id: "s3",
  heading: "Watering",
  body: "Water the beds every second morning.",
}

const initialState: State = { sections: [first, second, third], nextId: 4 }

export class DocStore extends Store.Tag<DocStore>()("editor/DocStore", {
  state: State,
  initialState,
  actions: {
    added: Store.action(
      Schema.Struct({ heading: Schema.String, body: Schema.String }),
      (state: State, { heading, body }): State => ({
        sections: [...state.sections, { id: `s${state.nextId}`, heading, body }],
        nextId: state.nextId + 1,
      }),
    ),
    replaced: Store.action(
      Sections,
      (state: State, sections): State => ({ ...state, sections }),
    ),
  },
  selectors: {
    sections: Store.selector(Sections, (state: State) => state.sections),
  },
}) {}
