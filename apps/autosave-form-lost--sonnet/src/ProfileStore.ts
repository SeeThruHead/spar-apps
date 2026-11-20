import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Profile, startingProfile } from "./Profile.ts"
import { Server } from "./server/Server.ts"

export const Edit = Schema.Struct({
  field: Schema.Literals(["name", "email", "phone", "city", "bio"]),
  value: Schema.String,
})

const State = Schema.Struct({
  draft: Profile,
  saved: Profile,
  edits: Schema.Finite,
  sentEdits: Schema.Finite,
  pending: Schema.Boolean,
  due: Schema.Boolean,
  saving: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = {
  draft: startingProfile,
  saved: startingProfile,
  edits: 0,
  sentEdits: 0,
  pending: false,
  due: false,
  saving: false,
}

const statusOf = (state: State): string => {
  if (state.pending) return "Unsaved changes"
  if (state.saving) return "Saving…"
  return "Saved"
}

export class ProfileStore extends Store.Tag<ProfileStore>()("profile/ProfileStore", {
  state: State,
  initialState,
  actions: {
    edited: Store.action(
      Edit,
      (state: State, { field, value }): State => ({
        ...state,
        draft: { ...state.draft, [field]: value },
        edits: state.edits + 1,
        pending: true,
        due: false,
      }),
    ),
    waitElapsed: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, due: true }),
    ),
    saveStarted: Store.action(
      Profile,
      (state: State): State => ({
        ...state,
        saving: true,
        due: false,
        pending: false,
        sentEdits: state.edits,
      }),
      (state) => (state.saving ? "A save is already running" : null),
    ),
    saved: Store.action(
      Profile,
      (state: State, answer): State => ({
        ...state,
        saving: false,
        saved: answer,
        draft: state.edits === state.sentEdits ? answer : state.draft,
      }),
      (state) => (state.saving ? null : "No save is running"),
    ),
  },
  selectors: {
    name: Store.selector(Schema.String, (state: State) => state.draft.name),
    email: Store.selector(Schema.String, (state: State) => state.draft.email),
    phone: Store.selector(Schema.String, (state: State) => state.draft.phone),
    city: Store.selector(Schema.String, (state: State) => state.draft.city),
    bio: Store.selector(Schema.String, (state: State) => state.draft.bio),
    savedName: Store.selector(Schema.String, (state: State) => `Name: ${state.saved.name}`),
    savedEmail: Store.selector(Schema.String, (state: State) => `Email: ${state.saved.email}`),
    savedPhone: Store.selector(Schema.String, (state: State) => `Phone: ${state.saved.phone}`),
    savedCity: Store.selector(Schema.String, (state: State) => `City: ${state.saved.city}`),
    savedBio: Store.selector(Schema.String, (state: State) => `Bio: ${state.saved.bio}`),
    status: Store.selector(Schema.String, statusOf),
  },
}) {}

export const waitsThenDue = Store.afterLatest(
  ProfileStore.actions.edited,
  (_payload, _state: State, send) =>
    Effect.andThen(
      Effect.sleep("500 millis"),
      send(ProfileStore.actions.waitElapsed, undefined),
    ),
)

export const startsWhenDue = Store.after(
  ProfileStore.actions.waitElapsed,
  (_payload, state: State, send) =>
    state.saving ? Effect.void : send(ProfileStore.actions.saveStarted, state.draft),
)

export const savesProfile = Store.after(
  ProfileStore.actions.saveStarted,
  (profile: Profile, _state: State, send) =>
    Effect.flatMap(Effect.service(Server), (server) =>
      Effect.flatMap(server.saveProfile(profile), (answer) =>
        send(ProfileStore.actions.saved, answer),
      ),
    ),
)

export const startsQueuedSave = Store.after(
  ProfileStore.actions.saved,
  (_payload, state: State, send) =>
    state.due ? send(ProfileStore.actions.saveStarted, state.draft) : Effect.void,
)

export const reactions = [waitsThenDue, startsWhenDue, savesProfile, startsQueuedSave]
