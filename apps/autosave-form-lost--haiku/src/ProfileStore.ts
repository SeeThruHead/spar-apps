import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Field, Profile, startingProfile } from "./profile.ts"
import { ProfileServer } from "./server/ProfileServer.ts"

export const Answer = Schema.Struct({ sent: Profile, saved: Profile })

export type Answer = typeof Answer.Type

const State = Schema.Struct({
  draft: Profile,
  sent: Profile,
  answer: Answer,
  phase: Schema.Literals(["idle", "saving"]),
  waiting: Schema.Boolean,
  due: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = {
  draft: startingProfile,
  sent: startingProfile,
  answer: { sent: startingProfile, saved: startingProfile },
  phase: "idle",
  waiting: false,
  due: false,
}

const startIfDue = (state: State): State =>
  state.due && !state.waiting && state.phase === "idle"
    ? { ...state, phase: "saving", sent: state.draft, due: false }
    : state

const adopt = (draft: Profile, sent: Profile, saved: Profile): Profile => ({
  name: draft.name === sent.name ? saved.name : draft.name,
  email: draft.email === sent.email ? saved.email : draft.email,
  phone: draft.phone === sent.phone ? saved.phone : draft.phone,
  city: draft.city === sent.city ? saved.city : draft.city,
  bio: draft.bio === sent.bio ? saved.bio : draft.bio,
})

const statusOf = (state: State): string =>
  state.due ? "Unsaved changes" : state.phase === "saving" ? "Saving…" : "Saved"

const edited = Store.action(
  Schema.Struct({ field: Field, value: Schema.String }),
  (state: State, { field, value }): State => ({
    ...state,
    draft: { ...state.draft, [field]: value },
    due: true,
    waiting: true,
  }),
)

const waitEnded = Store.action(Schema.Void, (state: State): State =>
  startIfDue({ ...state, waiting: false }),
)

const saveFinished = Store.action(Profile, (state: State, saved: Profile): State =>
  startIfDue({
    ...state,
    phase: "idle",
    draft: adopt(state.draft, state.sent, saved),
    answer: { sent: state.sent, saved },
  }),
)

export class ProfileStore extends Store.Tag<ProfileStore>()("profile/ProfileStore", {
  state: State,
  initialState,
  actions: { edited, waitEnded, saveFinished },
  selectors: {
    answer: Store.selector(Answer, (state: State) => state.answer),
    status: Store.selector(Schema.String, (state: State) => statusOf(state)),
  },
  phases: {
    of: (state: State) => state.phase,
    accepts: {
      idle: ["edited", "waitEnded"],
      saving: ["edited", "waitEnded", "saveFinished"],
    },
    internal: ["waitEnded", "saveFinished"],
  },
}) {}

export const waitForEdits = Store.afterLatest(
  ProfileStore.actions.edited,
  (_payload, _state: State, send) =>
    Effect.andThen(Effect.sleep("500 millis"), send(ProfileStore.actions.waitEnded, undefined)),
)

export const saveInFlight = Store.during("saving", (state: State, send) =>
  Effect.gen(function* () {
    const server = yield* ProfileServer
    const saved = yield* server.saveProfile(state.sent)

    yield* send(ProfileStore.actions.saveFinished, saved)
  }),
)
