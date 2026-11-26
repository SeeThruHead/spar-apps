import { Context, Effect, Layer, Ref } from "effect"
import { type Profile, startingProfile } from "../profile.ts"

const trimmed = (profile: Profile): Profile => ({
  name: profile.name.trim(),
  email: profile.email.trim(),
  phone: profile.phone.trim(),
  city: profile.city.trim(),
  bio: profile.bio.trim(),
})

export class ProfileServer extends Context.Service<
  ProfileServer,
  { readonly saveProfile: (profile: Profile) => Effect.Effect<Profile> }
>()("profile/ProfileServer") {
  static readonly layer = Layer.effect(
    ProfileServer,
    Effect.gen(function* () {
      const held = yield* Ref.make(startingProfile)

      return ProfileServer.of({
        saveProfile: (profile) =>
          Effect.gen(function* () {
            yield* Effect.sleep("600 millis")
            const stored = trimmed(profile)
            yield* Ref.set(held, stored)
            return stored
          }),
      })
    }),
  )
}
