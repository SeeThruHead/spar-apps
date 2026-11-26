import { Effect, Schema } from "effect"
import { Events, Reactive, UiState, compose, withEffectProps, withStore, withUiState } from "spar"
import { Profile, ProfileStore, startingProfile } from "./ProfileStore.ts"
import { ProfileServer } from "./server/ProfileServer.ts"

type Fields = {
  readonly name: UiState.UiState<string>
  readonly email: UiState.UiState<string>
  readonly phone: UiState.UiState<string>
  readonly city: UiState.UiState<string>
  readonly bio: UiState.UiState<string>
}

const halfSecond = Effect.sleep("500 millis")

const readFields = Effect.fnUntraced(function* (fields: Fields) {
  return {
    name: yield* fields.name.get,
    email: yield* fields.email.get,
    phone: yield* fields.phone.get,
    city: yield* fields.city.get,
    bio: yield* fields.bio.get,
  }
})

const replaceIfUnchanged = Effect.fnUntraced(function* (
  field: UiState.UiState<string>,
  sent: string,
  saved: string,
) {
  const now = yield* field.get
  if (now === sent) {
    yield* UiState.set(field, saved)
  }
})

const applyAnswer = Effect.fnUntraced(function* (fields: Fields, sent: Profile, saved: Profile) {
  yield* replaceIfUnchanged(fields.name, sent.name, saved.name)
  yield* replaceIfUnchanged(fields.email, sent.email, saved.email)
  yield* replaceIfUnchanged(fields.phone, sent.phone, saved.phone)
  yield* replaceIfUnchanged(fields.city, sent.city, saved.city)
  yield* replaceIfUnchanged(fields.bio, sent.bio, saved.bio)
})

const withSaving = Effect.fnUntraced(function* (props: Fields) {
  const store = yield* ProfileStore
  const server = yield* ProfileServer

  const sendAll: Effect.Effect<void> = Effect.gen(function* () {
    yield* store.commands.sendStarted()
    const sent = yield* readFields(props)
    const saved = yield* server.saveProfile(sent)
    yield* store.commands.answeredWith(saved)
    yield* applyAnswer(props, sent, saved)
    const due = yield* store.select.due.get
    const started = yield* store.select.sent.get
    if (due > started) {
      yield* sendAll
    }
  })

  const saveIfIdle: Effect.Effect<void> = Effect.gen(function* () {
    const started = yield* store.select.sent.get
    const answered = yield* store.select.answered.get
    if (started === answered) {
      yield* sendAll
    }
  })

  const edit = (field: UiState.UiState<string>) => (value: string): Effect.Effect<void> =>
    Effect.gen(function* () {
      yield* UiState.set(field, value)
      yield* store.commands.edited()
      const mine = yield* store.select.edits.get
      yield* halfSecond
      const latest = yield* store.select.edits.get
      if (latest === mine) {
        yield* store.commands.dueMarked(mine)
        yield* saveIfIdle
      }
    })

  return {
    onName: edit(props.name),
    onEmail: edit(props.email),
    onPhone: edit(props.phone),
    onCity: edit(props.city),
    onBio: edit(props.bio),
  }
})

const ProfileForm = compose(
  withUiState("name", Schema.String, startingProfile.name),
  withUiState("email", Schema.String, startingProfile.email),
  withUiState("phone", Schema.String, startingProfile.phone),
  withUiState("city", Schema.String, startingProfile.city),
  withUiState("bio", Schema.String, startingProfile.bio),
  withStore(ProfileStore, (store) => ({
    saved: store.select.saved,
    status: store.select.status,
  })),
  withEffectProps(withSaving),
)((props) => (
  <main class="profile">
    <h1>Profile</h1>
    <form aria-label="Profile" onSubmit={Events.prevent([])}>
      <p>
        <label for="profile-name">Name</label>{" "}
        <input
          id="profile-name"
          type="text"
          value={props.name}
          onInput={(event) => props.onName(event.currentTarget.value)}
        />
      </p>
      <p>
        <label for="profile-email">Email</label>{" "}
        <input
          id="profile-email"
          type="text"
          value={props.email}
          onInput={(event) => props.onEmail(event.currentTarget.value)}
        />
      </p>
      <p>
        <label for="profile-phone">Phone</label>{" "}
        <input
          id="profile-phone"
          type="text"
          value={props.phone}
          onInput={(event) => props.onPhone(event.currentTarget.value)}
        />
      </p>
      <p>
        <label for="profile-city">City</label>{" "}
        <input
          id="profile-city"
          type="text"
          value={props.city}
          onInput={(event) => props.onCity(event.currentTarget.value)}
        />
      </p>
      <p>
        <label for="profile-bio">Bio</label>{" "}
        <textarea
          id="profile-bio"
          value={props.bio}
          onInput={(event) => props.onBio(event.currentTarget.value)}
        />
      </p>
    </form>
    <p role="status" aria-label="Save status">
      {props.status}
    </p>
    <ul aria-label="Saved profile">
      <li>{Reactive.map(props.saved, (saved) => `Name: ${saved.name}`)}</li>
      <li>{Reactive.map(props.saved, (saved) => `Email: ${saved.email}`)}</li>
      <li>{Reactive.map(props.saved, (saved) => `Phone: ${saved.phone}`)}</li>
      <li>{Reactive.map(props.saved, (saved) => `City: ${saved.city}`)}</li>
      <li>{Reactive.map(props.saved, (saved) => `Bio: ${saved.bio}`)}</li>
    </ul>
  </main>
))

export const ProfilePage = ProfileForm
