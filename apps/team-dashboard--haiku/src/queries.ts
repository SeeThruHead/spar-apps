import { Effect, Schema } from "effect"
import { Query } from "spar"
import { ActivityFeed, BillingInfo, Notifications, Person, TeamInfo } from "./data.ts"
import { DashboardServer } from "./server/DashboardServer.ts"

export class MeQuery extends Query.Tag<MeQuery>()("dashboard/Me", {
  input: Schema.Void,
  success: Person,
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(DashboardServer), (server) => server.me),
}) {}

export class TeamQuery extends Query.Tag<TeamQuery>()("dashboard/Team", {
  input: Schema.String,
  success: TeamInfo,
  failure: Schema.String,
  load: (teamId: string) =>
    Effect.flatMap(Effect.service(DashboardServer), (server) => server.team(teamId)),
}) {}

export class NotificationsQuery extends Query.Tag<NotificationsQuery>()("dashboard/Notifications", {
  input: Schema.Void,
  success: Notifications,
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(DashboardServer), (server) => server.notifications),
}) {}

export class BillingQuery extends Query.Tag<BillingQuery>()("dashboard/Billing", {
  input: Schema.Void,
  success: BillingInfo,
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(DashboardServer), (server) => server.billing),
}) {}

export class ActivityQuery extends Query.Tag<ActivityQuery>()("dashboard/Activity", {
  input: Schema.Void,
  success: ActivityFeed,
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(DashboardServer), (server) => server.activity),
}) {}
