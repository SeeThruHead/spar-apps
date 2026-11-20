import { Effect, Schema } from "effect"
import { Router, Store } from "spar"
import type { Notifications, Profile } from "./domain.ts"
import { NotificationsQuery, ProfileQuery, SessionsQuery } from "./queries.ts"
import { notificationsRoute, profileRoute, sessionsRoute } from "./routes.ts"
import { SettingsServer } from "./server/SettingsServer.ts"

const Text = Schema.NullOr(Schema.String)
const Toggle = Schema.NullOr(Schema.Boolean)

export const Save = Schema.Literals(["idle", "saving", "saved"])
export type Save = typeof Save.Type

export const Page = Schema.Literals(["profile", "notifications", "sessions"])
export type Page = typeof Page.Type

export const From = Schema.Literals(["profile", "notifications", "sessions", "none"])
export type From = typeof From.Type

const ProfileDraft = Schema.Struct({ displayName: Text, email: Text, bio: Text })
export type ProfileDraft = typeof ProfileDraft.Type

const NotificationsDraft = Schema.Struct({
  comments: Toggle,
  mentions: Toggle,
  weekly: Toggle,
  news: Toggle,
})
export type NotificationsDraft = typeof NotificationsDraft.Type

const Settled = Schema.Struct({ ok: Schema.Boolean, error: Text })
type Settled = typeof Settled.Type

const State = Schema.Struct({
  ...ProfileDraft.fields,
  ...NotificationsDraft.fields,
  profileSave: Save,
  profileProblems: Schema.Array(Schema.String),
  profileError: Text,
  notificationsSave: Save,
  revoking: Text,
  revokePending: Schema.Boolean,
  leaving: Schema.NullOr(Page),
})
type State = typeof State.Type

const initialState: State = {
  displayName: null,
  email: null,
  bio: null,
  comments: null,
  mentions: null,
  weekly: null,
  news: null,
  profileSave: "idle",
  profileProblems: [],
  profileError: null,
  notificationsSave: "idle",
  revoking: null,
  revokePending: false,
  leaving: null,
}

export const NAME_PROBLEM = "Display name is required"
export const EMAIL_PROBLEM = "Email must contain @"

const settling = (save: Save): Save => (save === "saving" ? "saving" : "idle")

const profileDraftOf = (state: State): ProfileDraft => ({
  displayName: state.displayName,
  email: state.email,
  bio: state.bio,
})

const notificationsDraftOf = (state: State): NotificationsDraft => ({
  comments: state.comments,
  mentions: state.mentions,
  weekly: state.weekly,
  news: state.news,
})

export const shownProfile = (draft: ProfileDraft, saved: Profile | null): Profile => ({
  displayName: draft.displayName ?? saved?.displayName ?? "",
  email: draft.email ?? saved?.email ?? "",
  bio: draft.bio ?? saved?.bio ?? "",
})

export const shownNotifications = (
  draft: NotificationsDraft,
  saved: Notifications | null,
): Notifications => ({
  comments: draft.comments ?? saved?.comments ?? false,
  mentions: draft.mentions ?? saved?.mentions ?? false,
  weekly: draft.weekly ?? saved?.weekly ?? false,
  news: draft.news ?? saved?.news ?? false,
})

const differsProfile = (a: Profile, b: Profile): boolean =>
  a.displayName !== b.displayName || a.email !== b.email || a.bio !== b.bio

const differsNotifications = (a: Notifications, b: Notifications): boolean =>
  a.comments !== b.comments ||
  a.mentions !== b.mentions ||
  a.weekly !== b.weekly ||
  a.news !== b.news

export const profileDirty = (draft: ProfileDraft, saved: Profile | null): boolean =>
  saved !== null && differsProfile(shownProfile(draft, saved), saved)

export const notificationsDirty = (draft: NotificationsDraft, saved: Notifications | null): boolean =>
  saved !== null && differsNotifications(shownNotifications(draft, saved), saved)

export const problemsOf = (profile: Profile): ReadonlyArray<string> => [
  ...(profile.displayName.trim() === "" ? [NAME_PROBLEM] : []),
  ...(profile.email.includes("@") ? [] : [EMAIL_PROBLEM]),
]

export const profileStatus = (save: Save): string =>
  save === "saving" ? "Saving…" : save === "saved" ? "Profile saved" : ""

export const notificationsStatus = (save: Save): string =>
  save === "saving" ? "Saving…" : save === "saved" ? "Notifications saved" : ""

export class SettingsStore extends Store.Tag<SettingsStore>()("settings/Account", {
  state: State,
  initialState,
  actions: {
    displayNameEdited: Store.action(Schema.String, (state: State, value: string): State => ({
      ...state,
      displayName: value,
      profileSave: settling(state.profileSave),
    })),
    emailEdited: Store.action(Schema.String, (state: State, value: string): State => ({
      ...state,
      email: value,
      profileSave: settling(state.profileSave),
    })),
    bioEdited: Store.action(Schema.String, (state: State, value: string): State => ({
      ...state,
      bio: value,
      profileSave: settling(state.profileSave),
    })),
    profileSaveRequested: Store.action(
      Schema.Void,
      (state: State): State => state,
      (state) => (state.profileSave === "saving" ? "Profile is already being saved" : null),
    ),
    profileChecked: Store.action(
      Schema.Array(Schema.String),
      (state: State, problems: ReadonlyArray<string>): State => ({
        ...state,
        profileProblems: problems,
        profileError: null,
        profileSave: problems.length === 0 ? "saving" : "idle",
      }),
    ),
    profileSettled: Store.action(Settled, (state: State, result: Settled): State => ({
      ...state,
      profileSave: result.ok ? "saved" : "idle",
      profileError: result.error,
    })),
    commentsSet: Store.action(Schema.Boolean, (state: State, on: boolean): State => ({
      ...state,
      comments: on,
      notificationsSave: settling(state.notificationsSave),
    })),
    mentionsSet: Store.action(Schema.Boolean, (state: State, on: boolean): State => ({
      ...state,
      mentions: on,
      notificationsSave: settling(state.notificationsSave),
    })),
    weeklySet: Store.action(Schema.Boolean, (state: State, on: boolean): State => ({
      ...state,
      weekly: on,
      notificationsSave: settling(state.notificationsSave),
    })),
    newsSet: Store.action(Schema.Boolean, (state: State, on: boolean): State => ({
      ...state,
      news: on,
      notificationsSave: settling(state.notificationsSave),
    })),
    notificationsSaveRequested: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, notificationsSave: "saving" }),
      (state) =>
        state.notificationsSave === "saving" ? "Notifications are already being saved" : null,
    ),
    notificationsSettled: Store.action(
      Schema.Boolean,
      (state: State, ok: boolean): State => ({
        ...state,
        notificationsSave: ok ? "saved" : "idle",
      }),
    ),
    revokeOpened: Store.action(Schema.String, (state: State, id: string): State => ({
      ...state,
      revoking: id,
    })),
    revokeCancelled: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, revoking: null }),
      (state) => (state.revokePending ? "A session is being revoked" : null),
    ),
    revokeConfirmed: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, revokePending: true }),
      (state) =>
        state.revoking === null
          ? "No session is chosen"
          : state.revokePending
            ? "A session is already being revoked"
            : null,
    ),
    revokeFinished: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, revoking: null, revokePending: false }),
    ),
    navigationRequested: Store.action(
      Schema.Struct({ from: From, to: Page }),
      (state: State): State => state,
    ),
    leaveAsked: Store.action(Page, (state: State, to: Page): State => ({
      ...state,
      leaving: to,
    })),
    leaveConfirmed: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        displayName: null,
        email: null,
        bio: null,
        comments: null,
        mentions: null,
        weekly: null,
        news: null,
        profileSave: "idle",
        profileProblems: [],
        profileError: null,
        notificationsSave: "idle",
      }),
      (state) => (state.leaving === null ? "No page is waiting to be left" : null),
    ),
    leaveFinished: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, leaving: null }),
    ),
    stayed: Store.action(Schema.Void, (state: State): State => ({ ...state, leaving: null })),
  },
  selectors: {
    profileDraft: Store.selector(ProfileDraft, profileDraftOf),
    notificationsDraft: Store.selector(NotificationsDraft, notificationsDraftOf),
    profileSave: Store.selector(Save, (state: State) => state.profileSave),
    notificationsSave: Store.selector(Save, (state: State) => state.notificationsSave),
    profileProblems: Store.selector(Schema.Array(Schema.String), (state: State) => state.profileProblems),
    profileError: Store.selector(Text, (state: State) => state.profileError),
    revoking: Store.selector(Text, (state: State) => state.revoking),
    revokePending: Store.selector(Schema.Boolean, (state: State) => state.revokePending),
    leaving: Store.selector(Schema.NullOr(Page), (state: State) => state.leaving),
  },
}) {}

const open = (page: Page) =>
  Effect.flatMap(Effect.service(Router.Router), (router) =>
    page === "profile"
      ? router.go(profileRoute, {})
      : page === "notifications"
        ? router.go(notificationsRoute, {})
        : router.go(sessionsRoute, {}),
  )

const checkProfile = Store.after(
  SettingsStore.actions.profileSaveRequested,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const saved = yield* ProfileQuery.read()
    if (saved === null) {
      return
    }
    const next = shownProfile(profileDraftOf(state), saved)
    const problems = problemsOf(next)
    yield* send(SettingsStore.actions.profileChecked, problems)
    if (problems.length > 0) {
      return
    }
    const server = yield* SettingsServer
    const result = yield* server.saveProfile(next)
    yield* send(SettingsStore.actions.profileSettled, result)
  }),
)

const checkNotifications = Store.after(
  SettingsStore.actions.notificationsSaveRequested,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const saved = yield* NotificationsQuery.read()
    if (saved === null) {
      yield* send(SettingsStore.actions.notificationsSettled, false)
      return
    }
    const server = yield* SettingsServer
    const result = yield* server.saveNotifications(
      shownNotifications(notificationsDraftOf(state), saved),
    )
    yield* send(SettingsStore.actions.notificationsSettled, result.ok)
  }),
)

const revokeSession = Store.after(
  SettingsStore.actions.revokeConfirmed,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* SettingsServer
    yield* server.revokeSession(state.revoking ?? "")
    yield* send(SettingsStore.actions.revokeFinished, undefined)
  }),
)

const navigate = Store.after(
  SettingsStore.actions.navigationRequested,
  Effect.fnUntraced(function* (payload, state: State, send) {
    if (payload.from === payload.to) {
      return
    }
    const profile = yield* ProfileQuery.read()
    const notifications = yield* NotificationsQuery.read()
    const dirty =
      payload.from === "profile"
        ? profileDirty(profileDraftOf(state), profile)
        : payload.from === "notifications"
          ? notificationsDirty(notificationsDraftOf(state), notifications)
          : false
    if (dirty) {
      yield* send(SettingsStore.actions.leaveAsked, payload.to)
      return
    }
    yield* open(payload.to)
  }),
)

const leave = Store.after(
  SettingsStore.actions.leaveConfirmed,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    if (state.leaving !== null) {
      yield* open(state.leaving)
    }
    yield* send(SettingsStore.actions.leaveFinished, undefined)
  }),
)

export const settingsReactions = [
  checkProfile,
  checkNotifications,
  revokeSession,
  navigate,
  leave,
  ProfileQuery.invalidatedBy(SettingsStore.actions.profileSettled),
  NotificationsQuery.invalidatedBy(SettingsStore.actions.notificationsSettled),
  SessionsQuery.invalidatedBy(SettingsStore.actions.revokeFinished),
]
