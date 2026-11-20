import { Context, Effect, Layer, Ref } from "effect"
import type { Profile } from "../profile.ts"
import { startingProfile, trimmed } from "../profile.ts"

export class ProfileServer extends Context.Service<
  ProfileServer,
  {
    readonly saveProfile: (profile: Profile) => Effect.Effect<Profile>
  }
>()("profile/ProfileServer") {
  static readonly layer = Layer.effect(
    ProfileServer,
    Effect.gen(function* () {
      const stored = yield* Ref.make<Profile>(startingProfile)

      const saveProfile = Effect.fn("ProfileServer.saveProfile")(function* (profile: Profile) {
        yield* Effect.sleep("600 millis")
        const next = trimmed(profile)
        yield* Ref.update(stored, () => next)

        return next
      })

      return ProfileServer.of({ saveProfile })
    }),
  )
}
