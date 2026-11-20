import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, Router, View } from "spar"
import { Dialog } from "@spar/ui"
import { NavPage } from "./domain.ts"
import {
  CurrentLinkView,
  FrameView,
  LeaveContentView,
  NavItemView,
  NotFoundView,
  OtherLinkView,
  RedirectView,
} from "./FrameView.tsx"
import { NotificationsPage } from "./Notifications.ts"
import { ProfilePage } from "./Profile.ts"
import { ProfileQuery } from "./queries.ts"
import {
  home,
  notificationsRoute,
  profileRoute,
  securityRoute,
  sessionsRoute,
  settingsRoute,
} from "./routes.ts"
import { SessionsPage } from "./Sessions.ts"
import { SettingsStore } from "./SettingsStore.ts"

const linkFields = { link: Router.Link, label: Schema.String, onClick: Props.Action }

const CurrentLink = View.taking(linkFields, (outer) => Effect.succeed(outer))(CurrentLinkView)

const OtherLink = View.taking(linkFields, (outer) => Effect.succeed(outer))(OtherLinkView)

const LeaveContent = View.taking(
  { onLeave: Props.Action, onStay: Props.Action },
  (outer) => Effect.succeed(outer),
)(LeaveContentView)

const NavItem = View.taking(
  { page: NavPage, label: Schema.String },
  Effect.fnUntraced(function* ({ page, label }) {
    const store = yield* SettingsStore
    const router = yield* Router.Router

    const targets = {
      profile: { link: router.link(profileRoute, {}), go: router.go(profileRoute, {}) },
      notifications: {
        link: router.link(notificationsRoute, {}),
        go: router.go(notificationsRoute, {}),
      },
      sessions: { link: router.link(sessionsRoute, {}), go: router.go(sessionsRoute, {}) },
    }
    const target = targets[page]

    const onClick = Effect.gen(function* () {
      const shown = yield* store.select.page.get
      const dirty = yield* store.select.dirty.get

      if (shown === page) return
      if (dirty) {
        yield* store.commands.leaveAsked(page)
        return
      }
      yield* target.go
    })

    const props = { link: target.link, label, onClick }
    const current = Reactive.map(store.select.page, (shown) => shown === page)

    return {
      current: yield* pipe(current, Reactive.when(CurrentLink, props)),
      other: yield* pipe(
        Reactive.map(current, (is) => !is),
        Reactive.when(OtherLink, props),
      ),
    }
  }),
)(NavItemView)

const NotFound = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SettingsStore

    yield* store.commands.pageOpened("none")

    return {}
  }),
)(NotFoundView)

const RedirectToProfile = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    yield* Effect.forkScoped(router.replace(profileRoute, {}))

    return {}
  }),
)(RedirectView)

const RedirectToSessions = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    yield* Effect.forkScoped(router.replace(sessionsRoute, {}))

    return {}
  }),
)(RedirectView)

export const Frame = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SettingsStore
    const router = yield* Router.Router
    const profile = yield* ProfileQuery.ask()
    const name = yield* Reactive.zip(profile.value, store.select.savedName)

    const goTo = {
      profile: router.go(profileRoute, {}),
      notifications: router.go(notificationsRoute, {}),
      sessions: router.go(sessionsRoute, {}),
    }

    const onLeave = Effect.gen(function* () {
      const target = yield* store.select.leaving.get

      yield* store.commands.leaveConfirmed()
      if (target === null) return
      yield* goTo[target]
    })

    return {
      signedIn: Reactive.map(
        name,
        ([loaded, saved]) => `Signed in as ${saved ?? loaded?.displayName ?? ""}`,
      ),
      profileItem: yield* View.child(NavItem, { page: "profile", label: "Profile" }),
      notificationsItem: yield* View.child(NavItem, {
        page: "notifications",
        label: "Notifications",
      }),
      sessionsItem: yield* View.child(NavItem, { page: "sessions", label: "Sessions" }),
      page: yield* Router.outlet({
        routes: [
          Router.on(home, RedirectToProfile),
          Router.on(settingsRoute, RedirectToProfile),
          Router.on(securityRoute, RedirectToSessions),
          Router.on(profileRoute, ProfilePage),
          Router.on(notificationsRoute, NotificationsPage),
          Router.on(sessionsRoute, SessionsPage),
        ],
        otherwise: NotFound,
      }),
      dialog: yield* pipe(
        store.select.leavingOpen,
        Reactive.when(
          Dialog(
            { id: "leave", title: "Unsaved changes" },
            View.child(LeaveContent, { onLeave, onStay: store.commands.leaveCancelled() }),
          ),
          { onClose: store.commands.leaveCancelled() },
        ),
      ),
    }
  }),
)(FrameView)
