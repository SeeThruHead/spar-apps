import { Context, Effect, Layer, Ref } from "effect"
import { startingProfile } from "../Profile.ts"
import type { Profile } from "../Profile.ts"

const trimmed = (profile: Profile): Profile => ({
  name: profile.name.trim(),
  email: profile.email.trim(),
  phone: profile.phone.trim(),
  city: profile.city.trim(),
  bio: profile.bio.trim(),
})

export class Server extends Context.Service<
  Server,
  {
    readonly saveProfile: (profile: Profile) => Effect.Effect<Profile>
  }
>()("profile/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const stored = yield* Ref.make<Profile>(startingProfile)

      const saveProfile = Effect.fn("Server.saveProfile")(function* (profile: Profile) {
        yield* Effect.sleep("600 millis")
        yield* Ref.set(stored, trimmed(profile))
        return yield* Ref.get(stored)
      })

      return Server.of({ saveProfile })
    }),
  )
}
