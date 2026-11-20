import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Notifications, Profile, Session } from "./domain.ts"
import { SettingsServer } from "./server/SettingsServer.ts"

export class SettingsUnreachable extends Schema.TaggedError<
  SettingsUnreachable,
  { readonly brand: unique symbol }
>()("SettingsUnreachable", {}) {}

export class ProfileQuery extends Query.Tag<ProfileQuery>()("settings/Profile", {
  input: Schema.Void,
  success: Profile,
  failure: SettingsUnreachable,
  load: () => Effect.flatMap(Effect.service(SettingsServer), (server) => server.profile),
  staleAfter: "30 seconds",
}) {}

export class NotificationsQuery extends Query.Tag<NotificationsQuery>()("settings/Notifications", {
  input: Schema.Void,
  success: Notifications,
  failure: SettingsUnreachable,
  load: () => Effect.flatMap(Effect.service(SettingsServer), (server) => server.notifications),
  staleAfter: "30 seconds",
}) {}

export class SessionsQuery extends Query.Tag<SessionsQuery>()("settings/Sessions", {
  input: Schema.Void,
  success: Schema.Array(Session),
  failure: SettingsUnreachable,
  load: () => Effect.flatMap(Effect.service(SettingsServer), (server) => server.sessions),
  staleAfter: "30 seconds",
}) {}
