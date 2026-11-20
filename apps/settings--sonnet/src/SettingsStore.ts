import { Effect, Schema } from "effect"
import { Store } from "spar"
import {
  NavPage,
  Page,
  Profile,
  Switches,
  emptyProfile,
  emptySwitches,
  problemsOf,
  sameProfile,
  sameSwitches,
} from "./domain.ts"
import { NotificationsQuery, ProfileQuery } from "./queries.ts"
import { Server } from "./server/Server.ts"

const ProfileForm = Schema.Struct({
  ready: Schema.Boolean,
  draft: Profile,
  saved: Profile,
  saving: Schema.Boolean,
  status: Schema.String,
  problems: Schema.Array(Schema.String),
})

const NotificationsForm = Schema.Struct({
  ready: Schema.Boolean,
  draft: Switches,
  saved: Switches,
  saving: Schema.Boolean,
  status: Schema.String,
})

const Target = Schema.Struct({ id: Schema.String, device: Schema.String })

const Revoke = Schema.Struct({ target: Schema.NullOr(Target), revoking: Schema.Boolean })

const State = Schema.Struct({
  page: Page,
  profile: ProfileForm,
  notifications: NotificationsForm,
  savedName: Schema.NullOr(Schema.String),
  leaving: Schema.NullOr(NavPage),
  revoked: Schema.Array(Schema.String),
  revoke: Revoke,
})

type State = typeof State.Type

const initialState: State = {
  page: "none",
  profile: {
    ready: false,
    draft: emptyProfile,
    saved: emptyProfile,
    saving: false,
    status: "",
    problems: [],
  },
  notifications: {
    ready: false,
    draft: emptySwitches,
    saved: emptySwitches,
    saving: false,
    status: "",
  },
  savedName: null,
  leaving: null,
  revoked: [],
  revoke: { target: null, revoking: false },
}

const profileRefusal = (state: State): string | null => {
  if (state.profile.saving) return "A save is already in progress"
  if (!state.profile.ready) return "The profile has not loaded"
  return null
}

const notificationsRefusal = (state: State): string | null => {
  if (state.notifications.saving) return "A save is already in progress"
  if (!state.notifications.ready) return "The notifications have not loaded"
  return null
}

const revokingRefusal = (state: State): string | null =>
  state.revoke.revoking ? "A revoke is in progress" : null

const confirmRefusal = (state: State): string | null => {
  if (state.revoke.target === null) return "No session is being revoked"
  if (state.revoke.revoking) return "A revoke is already in progress"
  return null
}

const dirtyOf = (state: State): boolean => {
  if (state.page === "profile") {
    return state.profile.ready && !sameProfile(state.profile.draft, state.profile.saved)
  }
  if (state.page === "notifications") {
    return (
      state.notifications.ready &&
      !sameSwitches(state.notifications.draft, state.notifications.saved)
    )
  }
  return false
}

const revokeTextOf = (state: State): string =>
  state.revoke.target === null
    ? ""
    : `Revoke ${state.revoke.target.device}? That device will be signed out.`

const statusAfterEdit = (saving: boolean, status: string): string => (saving ? status : "")

const ProfileField = Schema.Literals(["displayName", "email", "bio"])

const SwitchField = Schema.Literals(["comments", "mentions", "weekly", "news"])

export class SettingsStore extends Store.Tag<SettingsStore>()("settings/SettingsStore", {
  state: State,
  initialState,
  actions: {
    pageOpened: Store.action(
      Page,
      (state: State, page: Page): State => ({
        ...state,
        page,
        leaving: null,
        profile: { ...state.profile, ready: false },
        notifications: { ...state.notifications, ready: false },
      }),
    ),
    profileOpened: Store.action(
      Profile,
      (state: State, loaded: Profile): State => ({
        ...state,
        profile: {
          ready: true,
          draft: loaded,
          saved: loaded,
          saving: false,
          status: "",
          problems: [],
        },
      }),
    ),
    profileEdited: Store.action(
      Schema.Struct({ field: ProfileField, value: Schema.String }),
      (
        state: State,
        { field, value }: { readonly field: typeof ProfileField.Type; readonly value: string },
      ): State => ({
        ...state,
        profile: {
          ...state.profile,
          draft: { ...state.profile.draft, [field]: value },
          status: statusAfterEdit(state.profile.saving, state.profile.status),
        },
      }),
    ),
    profileSubmitted: Store.action(
      Schema.Void,
      (state: State): State => {
        const problems = problemsOf(state.profile.draft)

        return {
          ...state,
          profile:
            problems.length > 0
              ? { ...state.profile, problems }
              : { ...state.profile, saving: true, status: "Saving…", problems: [] },
        }
      },
      profileRefusal,
    ),
    profileSaved: Store.action(
      Profile,
      (state: State, saved: Profile): State => ({
        ...state,
        savedName: saved.displayName,
        profile: state.profile.saving
          ? { ...state.profile, saving: false, status: "Profile saved", saved }
          : state.profile,
      }),
    ),
    profileRejected: Store.action(
      Schema.String,
      (state: State, message: string): State => ({
        ...state,
        profile: state.profile.saving
          ? { ...state.profile, saving: false, status: "", problems: [message] }
          : state.profile,
      }),
    ),
    notificationsOpened: Store.action(
      Switches,
      (state: State, loaded: Switches): State => ({
        ...state,
        notifications: { ready: true, draft: loaded, saved: loaded, saving: false, status: "" },
      }),
    ),
    switchToggled: Store.action(
      SwitchField,
      (state: State, field: typeof SwitchField.Type): State => ({
        ...state,
        notifications: {
          ...state.notifications,
          draft: { ...state.notifications.draft, [field]: !state.notifications.draft[field] },
          status: statusAfterEdit(state.notifications.saving, state.notifications.status),
        },
      }),
    ),
    notificationsSubmitted: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        notifications: { ...state.notifications, saving: true, status: "Saving…" },
      }),
      notificationsRefusal,
    ),
    notificationsSaved: Store.action(
      Switches,
      (state: State, saved: Switches): State => ({
        ...state,
        notifications: state.notifications.saving
          ? { ...state.notifications, saving: false, status: "Notifications saved", saved }
          : state.notifications,
      }),
    ),
    leaveAsked: Store.action(
      NavPage,
      (state: State, page: typeof NavPage.Type): State => ({ ...state, leaving: page }),
    ),
    leaveCancelled: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, leaving: null }),
    ),
    leaveConfirmed: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        leaving: null,
        profile: { ...state.profile, ready: false },
        notifications: { ...state.notifications, ready: false },
      }),
    ),
    revokeAsked: Store.action(
      Target,
      (state: State, target: typeof Target.Type): State => ({
        ...state,
        revoke: { target, revoking: false },
      }),
      revokingRefusal,
    ),
    revokeCancelled: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, revoke: { target: null, revoking: false } }),
      revokingRefusal,
    ),
    revokeConfirmed: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, revoke: { ...state.revoke, revoking: true } }),
      confirmRefusal,
    ),
    revoked: Store.action(
      Schema.String,
      (state: State, id: string): State => ({
        ...state,
        revoked: [...state.revoked, id],
        revoke: { target: null, revoking: false },
      }),
    ),
  },
  selectors: {
    page: Store.selector(Page, (state: State) => state.page),
    savedName: Store.selector(Schema.NullOr(Schema.String), (state: State) => state.savedName),
    dirty: Store.selector(Schema.Boolean, dirtyOf),
    leaving: Store.selector(Schema.NullOr(NavPage), (state: State) => state.leaving),
    leavingOpen: Store.selector(Schema.Boolean, (state: State) => state.leaving !== null),
    revoked: Store.selector(Schema.Array(Schema.String), (state: State) => state.revoked),
    revokeOpen: Store.selector(Schema.Boolean, (state: State) => state.revoke.target !== null),
    revoking: Store.selector(Schema.Boolean, (state: State) => state.revoke.revoking),
    revokeText: Store.selector(Schema.String, revokeTextOf),
    displayName: Store.selector(Schema.String, (state: State) => state.profile.draft.displayName),
    email: Store.selector(Schema.String, (state: State) => state.profile.draft.email),
    bio: Store.selector(Schema.String, (state: State) => state.profile.draft.bio),
    profileSaving: Store.selector(Schema.Boolean, (state: State) => state.profile.saving),
    profileStatus: Store.selector(Schema.String, (state: State) => state.profile.status),
    problems: Store.selector(Schema.Array(Schema.String), (state: State) => state.profile.problems),
    comments: Store.selector(Schema.Boolean, (state: State) => state.notifications.draft.comments),
    mentions: Store.selector(Schema.Boolean, (state: State) => state.notifications.draft.mentions),
    weekly: Store.selector(Schema.Boolean, (state: State) => state.notifications.draft.weekly),
    news: Store.selector(Schema.Boolean, (state: State) => state.notifications.draft.news),
    notificationsSaving: Store.selector(
      Schema.Boolean,
      (state: State) => state.notifications.saving,
    ),
    notificationsStatus: Store.selector(
      Schema.String,
      (state: State) => state.notifications.status,
    ),
  },
}) {}

const saveProfileAfter = Store.after(
  SettingsStore.actions.profileSubmitted,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const draft = state.profile.draft

    if (problemsOf(draft).length > 0) return

    const server = yield* Server
    const result = yield* server.saveProfile(draft)

    if (result.ok) {
      yield* send(SettingsStore.actions.profileSaved, draft)
      return
    }

    yield* send(SettingsStore.actions.profileRejected, result.error)
  }),
)

const saveNotificationsAfter = Store.after(
  SettingsStore.actions.notificationsSubmitted,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const draft = state.notifications.draft
    const server = yield* Server

    yield* server.saveNotifications(draft)
    yield* send(SettingsStore.actions.notificationsSaved, draft)
  }),
)

const revokeAfter = Store.after(
  SettingsStore.actions.revokeConfirmed,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const target = state.revoke.target

    if (target === null) return

    const server = yield* Server

    yield* server.revokeSession(target.id)
    yield* send(SettingsStore.actions.revoked, target.id)
  }),
)

export const SettingsStoreLive = SettingsStore.layer([
  saveProfileAfter,
  saveNotificationsAfter,
  revokeAfter,
  ProfileQuery.invalidatedBy(SettingsStore.actions.profileSaved),
  NotificationsQuery.invalidatedBy(SettingsStore.actions.notificationsSaved),
])
