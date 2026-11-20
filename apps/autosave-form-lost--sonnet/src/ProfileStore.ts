import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Profile, startingProfile } from "./api.ts"
import { Server } from "./server/Server.ts"

export const FieldName = Schema.Literals(["name", "email", "phone", "city", "bio"])

export const Change = Schema.Struct({ field: FieldName, value: Schema.String })

export const Seed = Schema.Struct({ rev: Schema.Finite, profile: Profile })

const State = Schema.Struct({
  saved: Profile,
  draft: Profile,
  seed: Seed,
  dirty: Schema.Boolean,
  due: Schema.Boolean,
  saving: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = {
  saved: startingProfile,
  draft: startingProfile,
  seed: { rev: 0, profile: startingProfile },
  dirty: false,
  due: false,
  saving: false,
}

const same = (a: Profile, b: Profile): boolean =>
  a.name === b.name &&
  a.email === b.email &&
  a.phone === b.phone &&
  a.city === b.city &&
  a.bio === b.bio

const statusOf = (state: State): string =>
  state.saving ? "Saving…" : state.dirty ? "Unsaved changes" : "Saved"

const itemsOf = (state: State): ReadonlyArray<string> => [
  `Name: ${state.saved.name}`,
  `Email: ${state.saved.email}`,
  `Phone: ${state.saved.phone}`,
  `City: ${state.saved.city}`,
  `Bio: ${state.saved.bio}`,
]

export class ProfileStore extends Store.Tag<ProfileStore>()("profile/ProfileStore", {
  state: State,
  initialState,
  actions: {
    fieldChanged: Store.action(
      Change,
      (state: State, change): State => ({
        ...state,
        draft: { ...state.draft, [change.field]: change.value },
        dirty: true,
        due: false,
      }),
    ),
    waitEnded: Store.action(Schema.Void, (state: State): State => ({ ...state, due: true })),
    saveStarted: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, saving: true, dirty: false, due: false }),
      (state) => (state.saving ? "A save is already running" : state.dirty ? null : "Nothing to save"),
    ),
    saveFinished: Store.action(Profile, (state: State, answer): State =>
      !state.dirty && !same(answer, state.draft)
        ? {
            ...state,
            saved: answer,
            draft: answer,
            seed: { rev: state.seed.rev + 1, profile: answer },
            saving: false,
          }
        : { ...state, saved: answer, saving: false },
    ),
  },
  selectors: {
    status: Store.selector(Schema.String, statusOf),
    items: Store.selector(Schema.Array(Schema.String), itemsOf),
    seeds: Store.selector(Schema.Array(Seed), (state: State) => [state.seed]),
  },
}) {}

export const debounce = Store.afterLatest(
  ProfileStore.actions.fieldChanged,
  (_change, _state: State, send) =>
    Effect.andThen(Effect.sleep("500 millis"), send(ProfileStore.actions.waitEnded, undefined)),
)

export const startSave = Store.after(
  ProfileStore.actions.waitEnded,
  (_payload, state: State, send) =>
    state.saving ? Effect.void : send(ProfileStore.actions.saveStarted, undefined),
)

export const callServer = Store.after(
  ProfileStore.actions.saveStarted,
  (_payload, state: State, send) =>
    Effect.gen(function* () {
      const server = yield* Effect.service(Server)
      const answer = yield* server.saveProfile(state.draft)

      yield* send(ProfileStore.actions.saveFinished, answer)
    }),
)

export const continueSave = Store.after(
  ProfileStore.actions.saveFinished,
  (_answer, state: State, send) =>
    state.dirty && state.due ? send(ProfileStore.actions.saveStarted, undefined) : Effect.void,
)
