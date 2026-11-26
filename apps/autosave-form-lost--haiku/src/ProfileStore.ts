import { Schema } from "effect"
import { Store } from "spar"
import { Profile, startingProfile } from "./profile.ts"

const State = Schema.Struct({
  saved: Profile,
  edits: Schema.Int,
  requested: Schema.Int,
  sent: Schema.Int,
  answered: Schema.Int,
})

type State = typeof State.Type

const Received = Schema.Struct({
  covers: Schema.Int,
  saved: Profile,
})

const initialState: State = {
  saved: startingProfile,
  edits: 0,
  requested: 0,
  sent: 0,
  answered: 0,
}

const statusOf = (state: State): string => {
  if (state.edits > state.sent) return "Unsaved changes"
  if (state.sent > state.answered) return "Saving…"
  return "Saved"
}

export class ProfileStore extends Store.Tag<ProfileStore>()("profile/ProfileStore", {
  state: State,
  initialState,
  actions: {
    edited: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      edits: state.edits + 1,
    })),
    requested: Store.action(Schema.Int, (state: State, stamp: number): State => ({
      ...state,
      requested: stamp,
    })),
    sending: Store.action(Schema.Int, (state: State, covers: number): State => ({
      ...state,
      sent: covers,
    })),
    received: Store.action(Received, (state: State, received: typeof Received.Type): State => ({
      ...state,
      answered: received.covers,
      saved: received.saved,
    })),
  },
  selectors: {
    saved: Store.selector(Profile, (state: State) => state.saved),
    status: Store.selector(Schema.String, statusOf),
    edits: Store.selector(Schema.Int, (state: State) => state.edits),
    requested: Store.selector(Schema.Int, (state: State) => state.requested),
    sent: Store.selector(Schema.Int, (state: State) => state.sent),
  },
}) {}
