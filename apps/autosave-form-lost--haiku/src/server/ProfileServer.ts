import { Context, Effect, Layer } from "effect"
import type { Profile } from "../ProfileStore.ts"

const tidied = (profile: Profile): Profile => ({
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
      return ProfileServer.of({
        saveProfile: Effect.fnUntraced(function* (profile: Profile) {
          yield* Effect.sleep("600 millis")
          return tidied(profile)
        }),
      })
    }),
  )
}
