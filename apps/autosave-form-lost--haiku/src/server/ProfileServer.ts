import { Context, Effect, Layer, Ref } from "effect"
import { Profile, startingProfile } from "../Profile.ts"

const trimmed = (text: string): string => text.replace(/^ +| +$/g, "")

const stored = (profile: Profile): Profile => ({
  name: trimmed(profile.name),
  email: trimmed(profile.email),
  phone: trimmed(profile.phone),
  city: trimmed(profile.city),
  bio: trimmed(profile.bio),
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
        saveProfile: Effect.fn("ProfileServer.saveProfile")(function* (profile: Profile) {
          yield* Effect.sleep("600 millis")
          const answer = stored(profile)
          yield* Ref.set(held, answer)
          return answer
        }),
      })
    }),
  )
}
