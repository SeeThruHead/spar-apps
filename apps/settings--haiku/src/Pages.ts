import { Dialog } from "@spar/ui"
import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, Router, View } from "spar"
import { Session } from "./domain.ts"
import {
  NAME_PROBLEM,
  EMAIL_PROBLEM,
  From,
  SettingsStore,
  notificationsStatus,
  profileStatus,
  shownNotifications,
  shownProfile,
} from "./SettingsStore.ts"
import { NotificationsQuery, ProfileQuery, SessionsQuery } from "./queries.ts"
import { notificationsRoute, profileRoute, sessionsRoute } from "./routes.ts"
import {
  AlertView,
  BlankView,
  FrameView,
  LeaveView,
  NotFoundView,
  NotificationsView,
  ProfileView,
  RevokeButtonView,
  RevokeView,
  SessionRowView,
  SessionsView,
} from "./SettingsView.tsx"

export const frameFor = (current: From) =>
  Effect.gen(function* () {
    const store = yield* SettingsStore
    const profile = yield* ProfileQuery.ask()
    const router = yield* Router.Router
    return {
      current,
      signedIn: Reactive.map(profile.value, (now) => `Signed in as ${now?.displayName ?? ""}`),
      profileHref: router.link(profileRoute, {}).href,
      notificationsHref: router.link(notificationsRoute, {}).href,
      sessionsHref: router.link(sessionsRoute, {}).href,
      onProfile: store.commands.navigationRequested({ from: current, to: "profile" }),
      onNotifications: store.commands.navigationRequested({ from: current, to: "notifications" }),
      onSessions: store.commands.navigationRequested({ from: current, to: "sessions" }),
    }
  })

export const ProfileContent = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SettingsStore
    const profile = yield* ProfileQuery.ask()
    const shown = yield* Reactive.zip(store.select.profileDraft, profile.value)
    const values = Reactive.map(shown, ([draft, saved]) => shownProfile(draft, saved))
    return {
      displayName: Reactive.map(values, (now) => now.displayName),
      email: Reactive.map(values, (now) => now.email),
      bio: Reactive.map(values, (now) => now.bio),
      nameAlert: yield* pipe(
        Reactive.map(store.select.profileProblems, (problems) => problems.includes(NAME_PROBLEM)),
        Reactive.when(AlertView, { text: Reactive.succeed(NAME_PROBLEM) }),
      ),
      emailAlert: yield* pipe(
        Reactive.map(store.select.profileProblems, (problems) => problems.includes(EMAIL_PROBLEM)),
        Reactive.when(AlertView, { text: Reactive.succeed(EMAIL_PROBLEM) }),
      ),
      errorAlert: yield* pipe(
        Reactive.map(store.select.profileError, (error) => error !== null),
        Reactive.when(AlertView, {
          text: Reactive.map(store.select.profileError, (error) => error ?? ""),
        }),
      ),
      status: Reactive.map(store.select.profileSave, profileStatus),
      busy: Reactive.map(store.select.profileSave, (save) => save === "saving"),
      onDisplayName: store.commands.displayNameEdited,
      onEmail: store.commands.emailEdited,
      onBio: store.commands.bioEdited,
      onSave: store.commands.profileSaveRequested(),
    }
  }),
)(ProfileView)

export const NotificationsContent = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SettingsStore
    const notifications = yield* NotificationsQuery.ask()
    const shown = yield* Reactive.zip(store.select.notificationsDraft, notifications.value)
    const values = Reactive.map(shown, ([draft, saved]) => shownNotifications(draft, saved))
    return {
      comments: Reactive.map(values, (now) => now.comments),
      mentions: Reactive.map(values, (now) => now.mentions),
      weekly: Reactive.map(values, (now) => now.weekly),
      news: Reactive.map(values, (now) => now.news),
      status: Reactive.map(store.select.notificationsSave, notificationsStatus),
      busy: Reactive.map(store.select.notificationsSave, (save) => save === "saving"),
      onComments: store.commands.commentsSet,
      onMentions: store.commands.mentionsSet,
      onWeekly: store.commands.weeklySet,
      onNews: store.commands.newsSet,
      onSave: store.commands.notificationsSaveRequested(),
    }
  }),
)(NotificationsView)

const SessionRow = View.taking(
  { id: Schema.String, session: Props.Reactive(Session) },
  Effect.fnUntraced(function* ({ id, session }) {
    const store = yield* SettingsStore
    return {
      device: Reactive.map(session, (now) => now.device),
      place: Reactive.map(session, (now) => now.place),
      note: Reactive.map(session, (now) => now.note),
      button: yield* pipe(
        Reactive.map(session, (now) => now.note !== "This device"),
        Reactive.when(RevokeButtonView, {
          label: Reactive.map(session, (now) => `Revoke ${now.device}`),
          onRevoke: store.commands.revokeOpened(id),
        }),
      ),
    }
  }),
)(SessionRowView)

export const RevokeContent = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SettingsStore
    const sessions = yield* SessionsQuery.ask()
    const shown = yield* Reactive.zip(store.select.revoking, sessions.value)
    return {
      question: Reactive.map(
        shown,
        ([id, all]) =>
          `Revoke ${all?.find((session) => session.id === id)?.device ?? ""}? That device will be signed out.`,
      ),
      pending: store.select.revokePending,
      onRevoke: store.commands.revokeConfirmed(),
      onCancel: store.commands.revokeCancelled(),
    }
  }),
)(RevokeView)

export const SessionsContent = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SettingsStore
    const sessions = yield* SessionsQuery.ask()
    const rows = yield* pipe(
      Reactive.map(sessions.value, (all) => all ?? []),
      Reactive.mapBy(
        (session: Session) => session.id,
        SessionRow,
        (session, id) => ({ id, session }),
      ),
    )
    const revoke = yield* pipe(
      Reactive.map(store.select.revoking, (id) => id !== null),
      Reactive.when(Dialog({ id: "revoke", title: "Revoke session" }, View.child(RevokeContent, {})), {
        onClose: store.commands.revokeCancelled(),
      }),
    )
    return {
      count: Reactive.map(sessions.value, (all) => String(all?.length ?? 0)),
      rows,
      revoke,
    }
  }),
)(SessionsView)

export const LeaveContent = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SettingsStore
    return {
      onLeave: store.commands.leaveConfirmed(),
      onStay: store.commands.stayed(),
    }
  }),
)(LeaveView)

export const NotFoundContent = View.connect(() => Effect.succeed({}))(NotFoundView)

export const RedirectToProfile = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router
    yield* router.replace(profileRoute, {})
    return {}
  }),
)(BlankView)

export const RedirectToSessions = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router
    yield* router.replace(sessionsRoute, {})
    return {}
  }),
)(BlankView)

export const ProfilePage = View.connect(
  Effect.fnUntraced(function* () {
    return { ...(yield* frameFor("profile")), page: yield* View.child(ProfileContent, {}) }
  }),
)(FrameView)

export const NotificationsPage = View.connect(
  Effect.fnUntraced(function* () {
    return {
      ...(yield* frameFor("notifications")),
      page: yield* View.child(NotificationsContent, {}),
    }
  }),
)(FrameView)

export const SessionsPage = View.connect(
  Effect.fnUntraced(function* () {
    return { ...(yield* frameFor("sessions")), page: yield* View.child(SessionsContent, {}) }
  }),
)(FrameView)

export const NotFoundPage = View.connect(
  Effect.fnUntraced(function* () {
    return { ...(yield* frameFor("none")), page: yield* View.child(NotFoundContent, {}) }
  }),
)(FrameView)
