import { Schema } from "effect"

export const Person = Schema.Struct({
  name: Schema.String,
  teamId: Schema.String,
})

export type Person = typeof Person.Type

export const TeamInfo = Schema.Struct({
  name: Schema.String,
  members: Schema.Int,
})

export type TeamInfo = typeof TeamInfo.Type

export const Notifications = Schema.Struct({
  unread: Schema.Int,
})

export type Notifications = typeof Notifications.Type

export const BillingInfo = Schema.Struct({
  plan: Schema.String,
  renews: Schema.String,
})

export type BillingInfo = typeof BillingInfo.Type

export const ActivityFeed = Schema.Struct({
  items: Schema.Array(Schema.String),
})

export type ActivityFeed = typeof ActivityFeed.Type
