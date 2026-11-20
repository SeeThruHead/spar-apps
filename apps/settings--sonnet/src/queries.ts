import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Profile, Session, Switches } from "./domain.ts"
import { Server } from "./server/Server.ts"

export class ProfileQuery extends Query.Tag<ProfileQuery>()("settings/Profile", {
  input: Schema.Void,
  success: Profile,
  failure: Schema.Never,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.getProfile()),
}) {}

export class NotificationsQuery extends Query.Tag<NotificationsQuery>()("settings/Notifications", {
  input: Schema.Void,
  success: Switches,
  failure: Schema.Never,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.getNotifications()),
}) {}

export class SessionsQuery extends Query.Tag<SessionsQuery>()("settings/Sessions", {
  input: Schema.Void,
  success: Schema.Array(Session),
  failure: Schema.Never,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.listSessions()),
}) {}
