import { Context, Effect, Layer, Ref } from "effect"
import { startingProfile } from "../profile.ts"
import type { Profile } from "../profile.ts"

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

      return Server.of({
        saveProfile: (profile) =>
          Effect.andThen(
            Effect.sleep("600 millis"),
            Ref.updateAndGet(stored, () => trimmed(profile)),
          ),
      })
    }),
  )
}
