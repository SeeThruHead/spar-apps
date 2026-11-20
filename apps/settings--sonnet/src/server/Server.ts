import { Context, Effect, Layer, Ref } from "effect"
import type { Profile, Session, Switches } from "../domain.ts"

export type SaveResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly error: string }

const saved: SaveResult = { ok: true }

const taken: SaveResult = { ok: false, error: "That email is already in use" }

const startProfile: Profile = {
  displayName: "Ada Lovelace",
  email: "ada@example.test",
  bio: "Mathematician and writer.",
}

const startSwitches: Switches = {
  comments: true,
  mentions: true,
  weekly: false,
  news: false,
}

const startSessions: ReadonlyArray<Session> = [
  { id: "s1", device: "Firefox on Linux", place: "Berlin", note: "This device" },
  { id: "s2", device: "Safari on iPhone", place: "Hamburg", note: "Last active 2 hours ago" },
  { id: "s3", device: "Chrome on Windows", place: "Munich", note: "Last active 3 days ago" },
]

export class Server extends Context.Service<
  Server,
  {
    readonly getProfile: () => Effect.Effect<Profile>
    readonly getNotifications: () => Effect.Effect<Switches>
    readonly listSessions: () => Effect.Effect<ReadonlyArray<Session>>
    readonly saveProfile: (profile: Profile) => Effect.Effect<SaveResult>
    readonly saveNotifications: (switches: Switches) => Effect.Effect<SaveResult>
    readonly revokeSession: (id: string) => Effect.Effect<SaveResult>
  }
>()("settings/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const profile = yield* Ref.make<Profile>(startProfile)
      const switches = yield* Ref.make<Switches>(startSwitches)
      const sessions = yield* Ref.make<ReadonlyArray<Session>>(startSessions)

      const after = <A>(millis: number, effect: Effect.Effect<A>): Effect.Effect<A> =>
        Effect.andThen(Effect.sleep(`${millis} millis`), effect)

      const storeProfile = (next: Profile): Effect.Effect<SaveResult> =>
        next.email === "taken@example.test"
          ? Effect.succeed(taken)
          : Effect.as(Ref.set(profile, next), saved)

      return Server.of({
        getProfile: () => after(0, Ref.get(profile)),
        getNotifications: () => after(0, Ref.get(switches)),
        listSessions: () => after(0, Ref.get(sessions)),
        saveProfile: (next) => after(400, storeProfile(next)),
        saveNotifications: (next) => after(400, Effect.as(Ref.set(switches, next), saved)),
        revokeSession: (id) =>
          after(
            400,
            Effect.as(
              Ref.update(sessions, (all) => all.filter((session) => session.id !== id)),
              saved,
            ),
          ),
      })
    }),
  )
}
