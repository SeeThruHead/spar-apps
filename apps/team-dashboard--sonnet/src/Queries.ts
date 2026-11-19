import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Activity, Billing, Me, Notifications, Team } from "./api.ts"
import { Server } from "./server/Server.ts"

export class MeQuery extends Query.Tag<MeQuery>()("dashboard/Me", {
  input: Schema.Void,
  success: Me,
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.me),
  staleAfter: "30 seconds",
}) {}

export class TeamQuery extends Query.Tag<TeamQuery>()("dashboard/Team", {
  input: Schema.String,
  success: Team,
  failure: Schema.String,
  load: (teamId: string) => Effect.flatMap(Effect.service(Server), (server) => server.team(teamId)),
  staleAfter: "30 seconds",
}) {}

export class NotificationsQuery extends Query.Tag<NotificationsQuery>()("dashboard/Notifications", {
  input: Schema.Void,
  success: Notifications,
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.notifications),
  staleAfter: "30 seconds",
}) {}

export class BillingQuery extends Query.Tag<BillingQuery>()("dashboard/Billing", {
  input: Schema.Void,
  success: Billing,
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.billing),
  staleAfter: "30 seconds",
}) {}

export class ActivityQuery extends Query.Tag<ActivityQuery>()("dashboard/Activity", {
  input: Schema.Void,
  success: Activity,
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.activity),
  staleAfter: "30 seconds",
}) {}
