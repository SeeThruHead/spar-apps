import { Context, Effect, Layer, Ref } from "effect"
import { startingProfile } from "../profile.ts"
import type { Profile } from "../profile.ts"

export class ProfileServer extends Context.Service<
  ProfileServer,
  {
    readonly save: (profile: Profile) => Effect.Effect<Profile>
  }
>()("profile/Server") {
  static readonly layer = Layer.effect(
    ProfileServer,
    Effect.gen(function* () {
      const stored = yield* Ref.make<Profile>(startingProfile)

      const save = Effect.fn("ProfileServer.save")(function* (profile: Profile) {
        yield* Effect.sleep("600 millis")

        const next: Profile = {
          name: profile.name.trim(),
          email: profile.email.trim(),
          phone: profile.phone.trim(),
          city: profile.city.trim(),
          bio: profile.bio.trim(),
        }

        yield* Ref.set(stored, next)

        return next
      })

      return ProfileServer.of({ save })
    }),
  )
}
