import { Schema } from "effect"
import { Store } from "spar"

export const Profile = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  phone: Schema.String,
  city: Schema.String,
  bio: Schema.String,
})

export type Profile = typeof Profile.Type

export const startingProfile: Profile = {
  name: "Ada Lovelace",
  email: "ada@example.test",
  phone: "555-0100",
  city: "London",
  bio: "Writes about engines.",
}

const State = Schema.Struct({
  saved: Profile,
  edits: Schema.Int,
  due: Schema.Int,
  sent: Schema.Int,
  answered: Schema.Int,
})

type State = typeof State.Type

const statusOf = (state: State): string => {
  if (state.edits > state.sent) {
    return "Unsaved changes"
  }
  if (state.sent > state.answered) {
    return "Saving…"
  }
  return "Saved"
}

export class ProfileStore extends Store.Tag<ProfileStore>()("profile/ProfileStore", {
  state: State,
  initialState: { saved: startingProfile, edits: 0, due: 0, sent: 0, answered: 0 },
  actions: {
    edited: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      edits: state.edits + 1,
    })),
    dueMarked: Store.action(Schema.Int, (state: State, edits: number): State => ({
      ...state,
      due: Math.max(state.due, edits),
    })),
    sendStarted: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      sent: state.edits,
    })),
    answeredWith: Store.action(Profile, (state: State, saved: Profile): State => ({
      ...state,
      saved,
      answered: state.sent,
    })),
  },
  selectors: {
    saved: Store.selector(Profile, (state: State) => state.saved),
    status: Store.selector(Schema.String, statusOf),
    edits: Store.selector(Schema.Int, (state: State) => state.edits),
    due: Store.selector(Schema.Int, (state: State) => state.due),
    sent: Store.selector(Schema.Int, (state: State) => state.sent),
    answered: Store.selector(Schema.Int, (state: State) => state.answered),
  },
}) {}
