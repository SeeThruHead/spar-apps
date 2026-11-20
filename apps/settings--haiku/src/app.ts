import "@spar/ui/styles.css"
import "./styles.css"
import { Dialog } from "@spar/ui"
import { Effect, Layer, pipe } from "effect"
import { Reactive, Router, View } from "spar"
import {
  LeaveContent,
  NotFoundPage,
  NotificationsPage,
  ProfilePage,
  RedirectToProfile,
  RedirectToSessions,
  SessionsPage,
} from "./Pages.ts"
import { NotificationsQuery, ProfileQuery, SessionsQuery } from "./queries.ts"
import {
  homeRoute,
  notificationsRoute,
  profileRoute,
  securityRoute,
  sessionsRoute,
  settingsRoute,
} from "./routes.ts"
import { SettingsStore, settingsReactions } from "./SettingsStore.ts"
import { SettingsServer } from "./server/SettingsServer.ts"
import { RootView } from "./SettingsView.tsx"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SettingsStore
    return {
      leaving: yield* pipe(
        Reactive.map(store.select.leaving, (now) => now !== null),
        Reactive.when(Dialog({ id: "leave", title: "Unsaved changes" }, View.child(LeaveContent, {})), {
          onClose: store.commands.stayed(),
        }),
      ),
      page: yield* Router.outlet({
        routes: [
          Router.on(homeRoute, RedirectToProfile),
          Router.on(settingsRoute, RedirectToProfile),
          Router.on(profileRoute, ProfilePage),
          Router.on(notificationsRoute, NotificationsPage),
          Router.on(securityRoute, RedirectToSessions),
          Router.on(sessionsRoute, SessionsPage),
        ],
        otherwise: NotFoundPage,
      }),
    }
  }),
)(RootView)

export const layer = SettingsStore.layer(settingsReactions).pipe(
  Layer.provideMerge(Layer.mergeAll(ProfileQuery.live, NotificationsQuery.live, SessionsQuery.live)),
  Layer.provideMerge(SettingsServer.layer),
  Layer.provideMerge(Router.Router.layerBrowser),
)
