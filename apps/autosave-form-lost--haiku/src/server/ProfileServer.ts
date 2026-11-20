import { Context, Effect, Layer, Ref } from "effect"
import type { Profile } from "../profile.ts"
import { starting } from "../profile.ts"

export class ProfileServer extends Context.Service<
  ProfileServer,
  {
    readonly saveProfile: (values: Profile) => Effect.Effect<Profile>
  }
>()("profile/ProfileServer") {
  static readonly layer = Layer.effect(
    ProfileServer,
    Effect.gen(function* () {
      const stored = yield* Ref.make<Profile>(starting)

      return ProfileServer.of({
        saveProfile: Effect.fn("ProfileServer.saveProfile")(function* (values: Profile) {
          yield* Effect.sleep("600 millis")

          const trimmed: Profile = {
            name: values.name.trim(),
            email: values.email.trim(),
            phone: values.phone.trim(),
            city: values.city.trim(),
            bio: values.bio.trim(),
          }

          yield* Ref.update(stored, () => trimmed)

          return trimmed
        }),
      })
    }),
  )
}
