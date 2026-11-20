import { Context, Effect, Layer, Ref } from "effect"
import type { Notifications, Profile, SaveResult, Session } from "../domain.ts"

const startingProfile: Profile = {
  displayName: "Ada Lovelace",
  email: "ada@example.test",
  bio: "Mathematician and writer.",
}

const startingNotifications: Notifications = {
  comments: true,
  mentions: true,
  weekly: false,
  news: false,
}

const startingSessions: ReadonlyArray<Session> = [
  { id: "s1", device: "Firefox on Linux", place: "Berlin", note: "This device" },
  { id: "s2", device: "Safari on iPhone", place: "Hamburg", note: "Last active 2 hours ago" },
  { id: "s3", device: "Chrome on Windows", place: "Munich", note: "Last active 3 days ago" },
]

const accepted: SaveResult = { ok: true, error: null }

const refused = (error: string): SaveResult => ({ ok: false, error })

export class SettingsServer extends Context.Service<
  SettingsServer,
  {
    readonly profile: Effect.Effect<Profile>
    readonly notifications: Effect.Effect<Notifications>
    readonly sessions: Effect.Effect<ReadonlyArray<Session>>
    readonly saveProfile: (next: Profile) => Effect.Effect<SaveResult>
    readonly saveNotifications: (next: Notifications) => Effect.Effect<SaveResult>
    readonly revokeSession: (id: string) => Effect.Effect<SaveResult>
  }
>()("settings/Server") {
  static readonly layer = Layer.effect(
    SettingsServer,
    Effect.gen(function* () {
      const profile = yield* Ref.make(startingProfile)
      const notifications = yield* Ref.make(startingNotifications)
      const sessions = yield* Ref.make(startingSessions)

      return SettingsServer.of({
        profile: Ref.get(profile),
        notifications: Ref.get(notifications),
        sessions: Ref.get(sessions),
        saveProfile: (next) =>
          Effect.gen(function* () {
            yield* Effect.sleep("400 millis")
            if (next.email === "taken@example.test") {
              return refused("That email is already in use")
            }
            yield* Ref.set(profile, next)
            return accepted
          }),
        saveNotifications: (next) =>
          Effect.gen(function* () {
            yield* Effect.sleep("400 millis")
            yield* Ref.set(notifications, next)
            return accepted
          }),
        revokeSession: (id) =>
          Effect.gen(function* () {
            yield* Effect.sleep("400 millis")
            yield* Ref.update(sessions, (all) => all.filter((session) => session.id !== id))
            return accepted
          }),
      })
    }),
  )
}
