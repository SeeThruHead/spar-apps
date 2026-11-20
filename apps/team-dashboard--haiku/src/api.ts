import { Schema } from "effect"

export class DashboardUnavailable extends Schema.TaggedError<
  DashboardUnavailable,
  { readonly brand: unique symbol }
>()("DashboardUnavailable", {}) {
  override get message() {
    return "The dashboard could not be loaded."
  }
}

export const Me = Schema.Struct({ name: Schema.String, teamId: Schema.String })

export type Me = typeof Me.Type

export const Team = Schema.Struct({ name: Schema.String, members: Schema.Int })

export type Team = typeof Team.Type

export const Notifications = Schema.Struct({ unread: Schema.Int })

export type Notifications = typeof Notifications.Type

export const Billing = Schema.Struct({ plan: Schema.String, renews: Schema.String })

export type Billing = typeof Billing.Type

export const Activity = Schema.Struct({ items: Schema.Array(Schema.String) })

export type Activity = typeof Activity.Type
