import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { emptyProfile } from "./domain.ts"
import { ProfileQuery } from "./queries.ts"
import { SettingsStore } from "./SettingsStore.ts"
import { ProblemView, ProfileFormView, ProfilePageView } from "./ProfileView.tsx"

const ProfileForm = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SettingsStore
    const profile = yield* ProfileQuery.ask()
    const loaded = yield* profile.value.get

    yield* store.commands.profileOpened(loaded ?? emptyProfile)

    return {
      displayName: store.select.displayName,
      email: store.select.email,
      bio: store.select.bio,
      saving: store.select.profileSaving,
      status: store.select.profileStatus,
      problems: yield* pipe(
        store.select.problems,
        Reactive.mapBy(
          (problem: string) => problem,
          ProblemView,
          (problem) => ({ text: problem }),
        ),
      ),
      onDisplayName: (value: string) =>
        store.commands.profileEdited({ field: "displayName", value }),
      onEmail: (value: string) => store.commands.profileEdited({ field: "email", value }),
      onBio: (value: string) => store.commands.profileEdited({ field: "bio", value }),
      onSubmit: store.commands.profileSubmitted(),
    }
  }),
)(ProfileFormView)

export const ProfilePage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SettingsStore
    const profile = yield* ProfileQuery.ask()

    yield* store.commands.pageOpened("profile")

    return {
      form: yield* pipe(
        Reactive.map(profile.value, (value) => value !== null),
        Reactive.when(ProfileForm, {}),
      ),
    }
  }),
)(ProfilePageView)
