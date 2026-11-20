import { Effect } from "effect"
import { View } from "spar"
import { ProfileStore } from "./ProfileStore.ts"
import { ProfileView } from "./ProfileView.tsx"

export const ProfileForm = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ProfileStore

    return {
      name: store.select.name,
      email: store.select.email,
      phone: store.select.phone,
      city: store.select.city,
      bio: store.select.bio,
      status: store.select.status,
      savedName: store.select.savedName,
      savedEmail: store.select.savedEmail,
      savedPhone: store.select.savedPhone,
      savedCity: store.select.savedCity,
      savedBio: store.select.savedBio,
      onEdit: store.commands.edited,
    }
  }),
)(ProfileView)
