import { Schema } from "effect"

export const Profile = Schema.Struct({
  displayName: Schema.String,
  email: Schema.String,
  bio: Schema.String,
})

export type Profile = typeof Profile.Type

export const Notifications = Schema.Struct({
  comments: Schema.Boolean,
  mentions: Schema.Boolean,
  weekly: Schema.Boolean,
  news: Schema.Boolean,
})

export type Notifications = typeof Notifications.Type

export const Session = Schema.Struct({
  id: Schema.String,
  device: Schema.String,
  place: Schema.String,
  note: Schema.String,
})

export type Session = typeof Session.Type

export const SaveResult = Schema.Struct({
  ok: Schema.Boolean,
  error: Schema.NullOr(Schema.String),
})

export type SaveResult = typeof SaveResult.Type
