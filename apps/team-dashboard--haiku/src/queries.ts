import { Effect, Layer, Schema } from "effect"
import { Query } from "spar"
import { Activity, Billing, DashboardUnavailable, Me, Notifications, Team } from "./api.ts"
import { Server } from "./server/Server.ts"

export class MeQuery extends Query.Tag<MeQuery>()("team-dashboard/Me", {
  input: Schema.Void,
  success: Me,
  failure: DashboardUnavailable,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.me),
}) {}

export class TeamQuery extends Query.Tag<TeamQuery>()("team-dashboard/Team", {
  input: Schema.String,
  success: Team,
  failure: DashboardUnavailable,
  load: (teamId) => Effect.flatMap(Effect.service(Server), (server) => server.team(teamId)),
}) {}

export class NotificationsQuery extends Query.Tag<NotificationsQuery>()(
  "team-dashboard/Notifications",
  {
    input: Schema.Void,
    success: Notifications,
    failure: DashboardUnavailable,
    load: () => Effect.flatMap(Effect.service(Server), (server) => server.notifications),
  },
) {}

export class BillingQuery extends Query.Tag<BillingQuery>()("team-dashboard/Billing", {
  input: Schema.Void,
  success: Billing,
  failure: DashboardUnavailable,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.billing),
}) {}

export class ActivityQuery extends Query.Tag<ActivityQuery>()("team-dashboard/Activity", {
  input: Schema.Void,
  success: Activity,
  failure: DashboardUnavailable,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.activity),
}) {}

export const layer = Layer.mergeAll(
  MeQuery.live,
  TeamQuery.live,
  NotificationsQuery.live,
  BillingQuery.live,
  ActivityQuery.live,
).pipe(Layer.provide(Server.layer))
