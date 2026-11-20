import { Duration, Effect, Schema } from "effect"
import { Store } from "spar"
import { FieldName, Profile, startingProfile } from "./profile.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  saved: Profile,
  draft: Profile,
  dirty: Schema.Boolean,
  waitOver: Schema.Boolean,
  saving: Schema.Boolean,
  seq: Schema.Finite,
})

type State = typeof State.Type

const initialState: State = {
  saved: startingProfile,
  draft: startingProfile,
  dirty: false,
  waitOver: false,
  saving: false,
  seq: 0,
}

const statusOf = (state: State): string =>
  state.dirty ? "Unsaved changes" : state.saving ? "Saving…" : "Saved"

export class ProfileStore extends Store.Tag<ProfileStore>()("profile/ProfileStore", {
  state: State,
  initialState,
  actions: {
    edited: Store.action(
      Schema.Struct({ field: FieldName, value: Schema.String }),
      (state: State, { field, value }): State => ({
        ...state,
        draft: { ...state.draft, [field]: value },
        dirty: true,
        waitOver: false,
      }),
    ),
    waitEnded: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, waitOver: true }),
      (state) => (state.dirty ? null : "Nothing is waiting to be saved"),
    ),
    saveStarted: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, saving: true, dirty: false, waitOver: false }),
      (state) =>
        state.saving
          ? "A save is already running"
          : state.dirty && state.waitOver
            ? null
            : "No save is due",
    ),
    saveAnswered: Store.action(
      Profile,
      (state: State, answer): State =>
        state.dirty
          ? { ...state, saving: false, saved: answer }
          : { ...state, saving: false, saved: answer, draft: answer, seq: state.seq + 1 },
      (state) => (state.saving ? null : "No save is running"),
    ),
  },
  selectors: {
    saved: Store.selector(Profile, (state: State) => state.saved),
    status: Store.selector(Schema.String, statusOf),
    dirty: Store.selector(Schema.Boolean, (state: State) => state.dirty),
    seq: Store.selector(Schema.Finite, (state: State) => state.seq),
  },
}) {}

export const waitAfterEdit = Store.afterLatest(
  ProfileStore.actions.edited,
  (_payload, _state: State, send) =>
    Effect.andThen(
      Effect.sleep(Duration.millis(500)),
      send(ProfileStore.actions.waitEnded, undefined),
    ),
)

export const startAfterWait = Store.after(
  ProfileStore.actions.waitEnded,
  (_payload, _state: State, send) => send(ProfileStore.actions.saveStarted, undefined),
)

export const callServer = Store.after(
  ProfileStore.actions.saveStarted,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* Server
    const answer = yield* server.saveProfile(state.draft)

    yield* send(ProfileStore.actions.saveAnswered, answer)
  }),
)

export const startAfterAnswer = Store.after(
  ProfileStore.actions.saveAnswered,
  (_payload, _state: State, send) => send(ProfileStore.actions.saveStarted, undefined),
)

export const reactions = [waitAfterEdit, startAfterWait, callServer, startAfterAnswer]
