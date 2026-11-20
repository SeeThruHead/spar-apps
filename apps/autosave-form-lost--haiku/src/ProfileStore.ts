import { Effect, Schema } from "effect"
import { Store } from "spar"
import { ProfileServer } from "./server/ProfileServer.ts"
import { Profile, starting } from "./profile.ts"

const Change = Schema.Struct({
  field: Schema.Literals(["name", "email", "phone", "city", "bio"]),
  value: Schema.String,
})

const State = Schema.Struct({
  saved: Profile,
  draft: Profile,
  unsent: Schema.Boolean,
  waiting: Schema.Boolean,
  saving: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = {
  saved: starting,
  draft: starting,
  unsent: false,
  waiting: false,
  saving: false,
}

const ready = (state: State): boolean => state.unsent && !state.waiting && !state.saving

const statusOf = (state: State): string =>
  state.unsent ? "Unsaved changes" : state.saving ? "Saving…" : "Saved"

export class ProfileStore extends Store.Tag<ProfileStore>()("profile/ProfileStore", {
  state: State,
  initialState,
  actions: {
    edited: Store.action(
      Change,
      (state: State, change): State => ({
        ...state,
        draft: { ...state.draft, [change.field]: change.value },
        unsent: true,
        waiting: true,
      }),
    ),
    waitEnded: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, waiting: false }),
    ),
    saveStarted: Store.action(
      Profile,
      (state: State): State => ({ ...state, unsent: false, saving: true }),
    ),
    saveAnswered: Store.action(
      Profile,
      (state: State, saved): State => ({ ...state, saved, saving: false }),
    ),
  },
  selectors: {
    status: Store.selector(Schema.String, statusOf),
    saved: Store.selector(Profile, (state: State) => state.saved),
  },
}) {}

export const pauseAfterEdit = Store.afterLatest(
  ProfileStore.actions.edited,
  (_payload, _state: State, send) =>
    Effect.andThen(Effect.sleep("500 millis"), send(ProfileStore.actions.waitEnded, undefined)),
)

export const startAfterWait = Store.after(
  ProfileStore.actions.waitEnded,
  (_payload, state: State, send) =>
    ready(state) ? send(ProfileStore.actions.saveStarted, state.draft) : Effect.void,
)

export const startAfterAnswer = Store.after(
  ProfileStore.actions.saveAnswered,
  (_payload, state: State, send) =>
    ready(state) ? send(ProfileStore.actions.saveStarted, state.draft) : Effect.void,
)

export const callServer = Store.after(
  ProfileStore.actions.saveStarted,
  Effect.fnUntraced(function* (sent: Profile, _state: State, send) {
    const server = yield* ProfileServer
    const answer = yield* server.saveProfile(sent)

    yield* send(ProfileStore.actions.saveAnswered, answer)
  }),
)
