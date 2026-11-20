import { Effect } from "effect"
import { Reactive, View } from "spar"
import { ProfileStore } from "./ProfileStore.ts"
import { ProfilePageView } from "./ProfilePageView.tsx"

export const ProfilePage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ProfileStore
    const draft = store.select.draft
    const saved = store.select.saved

    return {
      name: Reactive.map(draft, (profile) => profile.name),
      email: Reactive.map(draft, (profile) => profile.email),
      phone: Reactive.map(draft, (profile) => profile.phone),
      city: Reactive.map(draft, (profile) => profile.city),
      bio: Reactive.map(draft, (profile) => profile.bio),
      status: store.select.status,
      savedName: Reactive.map(saved, (profile) => `Name: ${profile.name}`),
      savedEmail: Reactive.map(saved, (profile) => `Email: ${profile.email}`),
      savedPhone: Reactive.map(saved, (profile) => `Phone: ${profile.phone}`),
      savedCity: Reactive.map(saved, (profile) => `City: ${profile.city}`),
      savedBio: Reactive.map(saved, (profile) => `Bio: ${profile.bio}`),
      onEdit: store.commands.edited,
      onSubmit: Effect.void,
    }
  }),
)(ProfilePageView)
