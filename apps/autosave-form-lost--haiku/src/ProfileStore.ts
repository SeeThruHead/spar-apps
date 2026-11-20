import { Effect, Schema } from "effect"
import { Store } from "spar"
import { ProfileServer } from "./server/ProfileServer.ts"
import { Edit, Profile, startingProfile } from "./profile.ts"

const State = Schema.Struct({
  draft: Profile,
  saved: Profile,
  sent: Profile,
  saving: Schema.Boolean,
  dirty: Schema.Boolean,
  due: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = {
  draft: startingProfile,
  saved: startingProfile,
  sent: startingProfile,
  saving: false,
  dirty: false,
  due: false,
}

const sameProfile = (left: Profile, right: Profile): boolean =>
  left.name === right.name &&
  left.email === right.email &&
  left.phone === right.phone &&
  left.city === right.city &&
  left.bio === right.bio

const statusOf = (state: State): string => {
  if (state.saving) return "Saving…"
  if (state.dirty) return "Unsaved changes"
  return "Saved"
}

export class ProfileStore extends Store.Tag<ProfileStore>()("profile/ProfileStore", {
  state: State,
  initialState,
  actions: {
    edited: Store.action(Edit, (state: State, edit: Edit): State => ({
      ...state,
      draft: { ...state.draft, [edit.field]: edit.value },
      dirty: true,
      due: false,
    })),
    waitEnded: Store.action(Schema.Void, (state: State): State => ({ ...state, due: true })),
    sendStarted: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        sent: state.draft,
        saving: true,
        dirty: false,
        due: false,
      }),
    ),
    saveAnswered: Store.action(Profile, (state: State, answer: Profile): State => ({
      ...state,
      saved: answer,
      draft: sameProfile(state.draft, state.sent) ? answer : state.draft,
      saving: false,
    })),
  },
  selectors: {
    draft: Store.selector(Profile, (state: State) => state.draft),
    saved: Store.selector(Profile, (state: State) => state.saved),
    status: Store.selector(Schema.String, statusOf),
  },
}) {}

export const profileReactions = [
  Store.afterLatest(ProfileStore.actions.edited, (_payload, _state, send) =>
    Effect.andThen(Effect.sleep("500 millis"), send(ProfileStore.actions.waitEnded, undefined)),
  ),
  Store.after(ProfileStore.actions.waitEnded, (_payload, state: State, send) =>
    state.saving ? Effect.void : send(ProfileStore.actions.sendStarted, undefined),
  ),
  Store.after(
    ProfileStore.actions.sendStarted,
    Effect.fnUntraced(function* (_payload, state: State, send) {
      const server = yield* ProfileServer
      const answer = yield* server.save(state.draft)

      yield* send(ProfileStore.actions.saveAnswered, answer)
    }),
  ),
  Store.after(ProfileStore.actions.saveAnswered, (_payload, state: State, send) =>
    state.due ? send(ProfileStore.actions.sendStarted, undefined) : Effect.void,
  ),
]
