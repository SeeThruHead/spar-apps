import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Profile, startingProfile } from "./Profile.ts"

const State = Schema.Struct({
  saved: Profile,
  saving: Schema.Boolean,
  dirty: Schema.Boolean,
  due: Schema.Finite,
})

type State = typeof State.Type

const Row = Schema.Struct({ key: Schema.String, text: Schema.String })

type Row = typeof Row.Type

const initialState: State = { saved: startingProfile, saving: false, dirty: false, due: 0 }

const rowsOf = (saved: Profile): ReadonlyArray<Row> => [
  { key: "Name", text: `Name: ${saved.name}` },
  { key: "Email", text: `Email: ${saved.email}` },
  { key: "Phone", text: `Phone: ${saved.phone}` },
  { key: "City", text: `City: ${saved.city}` },
  { key: "Bio", text: `Bio: ${saved.bio}` },
]

const statusOf = (state: State): string => {
  if (state.dirty) return "Unsaved changes"
  if (state.saving) return "Saving…"
  return "Saved"
}

export class ProfileStore extends Store.Tag<ProfileStore>()("profile/ProfileStore", {
  state: State,
  initialState,
  actions: {
    edited: Store.action(Schema.Void, (state: State): State => ({ ...state, dirty: true })),
    saveStarted: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      saving: true,
      dirty: false,
    })),
    saveAnswered: Store.action(Profile, (state: State, saved: Profile): State => ({
      ...state,
      saved,
      saving: false,
    })),
  },
  selectors: {
    rows: Store.selector(Schema.Array(Row), (state: State) => rowsOf(state.saved)),
    status: Store.selector(Schema.String, statusOf),
    due: Store.selector(Schema.Finite, (state: State) => state.due),
  },
  tasks: {
    quiet: Store.task(Schema.Void, {
      result: Schema.Void,
      run: (_: void) => Effect.sleep("500 millis"),
      finish: (state: State): State => ({ ...state, due: state.due + 1 }),
      mode: "switch",
    }),
  },
}) {}
