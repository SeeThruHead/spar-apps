import { Schema } from "effect"
import { Store } from "spar"
import { Sections, startingSections } from "./domain.ts"
import type { Section } from "./domain.ts"

const State = Schema.Struct({ sections: Sections })

type State = typeof State.Type

const initialState: State = { sections: startingSections }

export class SavedStore extends Store.Tag<SavedStore>()("doc/Saved", {
  state: State,
  initialState,
  actions: {
    saved: Store.action(Sections, (_state: State, sections: ReadonlyArray<Section>): State => ({
      sections,
    })),
  },
  selectors: {
    sections: Store.selector(Sections, (state: State) => state.sections),
  },
}) {}
