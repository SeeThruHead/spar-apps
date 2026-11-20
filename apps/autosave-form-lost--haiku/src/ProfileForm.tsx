import { Effect, Schema, Stream } from "effect"
import { Events, Reactive, UiState, compose, withStore } from "spar"
import type { Field } from "./profile.ts"
import { fields, startingProfile } from "./profile.ts"
import { ProfileStore } from "./ProfileStore.ts"
import type { Answer } from "./ProfileStore.ts"

const withDrafts = Effect.fnUntraced(function* () {
  const store = yield* ProfileStore
  const name = yield* UiState.make("name", Schema.String, startingProfile.name)
  const email = yield* UiState.make("email", Schema.String, startingProfile.email)
  const phone = yield* UiState.make("phone", Schema.String, startingProfile.phone)
  const city = yield* UiState.make("city", Schema.String, startingProfile.city)
  const bio = yield* UiState.make("bio", Schema.String, startingProfile.bio)
  const drafts = { name, email, phone, city, bio }

  const onEdit = (field: Field, value: string) => [
    UiState.set(drafts[field], value),
    store.commands.edited({ field, value }),
  ]

  const showAnswer = (answer: Answer) =>
    Effect.forEach(
      fields,
      (field) =>
        Effect.gen(function* () {
          const typed = yield* drafts[field].get

          if (typed === answer.sent[field] && typed !== answer.saved[field]) {
            yield* UiState.set(drafts[field], answer.saved[field])
          }
        }),
      { discard: true },
    )

  yield* Effect.forkScoped(Stream.runForEach(store.select.answer.changes, showAnswer))

  return { name, email, phone, city, bio, onEdit }
})

export const Root = compose(
  withStore(ProfileStore, (store) => ({
    answer: store.select.answer,
    status: store.select.status,
  })),
  withDrafts,
)((props) => (
  <main>
    <h1>Profile</h1>
    <form aria-label="Profile" onSubmit={Events.prevent([])}>
      <p>
        <label for="profile-name">Name</label>
        <input
          id="profile-name"
          type="text"
          value={props.name}
          onInput={(event) => props.onEdit("name", event.currentTarget.value)}
        />
      </p>
      <p>
        <label for="profile-email">Email</label>
        <input
          id="profile-email"
          type="text"
          value={props.email}
          onInput={(event) => props.onEdit("email", event.currentTarget.value)}
        />
      </p>
      <p>
        <label for="profile-phone">Phone</label>
        <input
          id="profile-phone"
          type="text"
          value={props.phone}
          onInput={(event) => props.onEdit("phone", event.currentTarget.value)}
        />
      </p>
      <p>
        <label for="profile-city">City</label>
        <input
          id="profile-city"
          type="text"
          value={props.city}
          onInput={(event) => props.onEdit("city", event.currentTarget.value)}
        />
      </p>
      <p>
        <label for="profile-bio">Bio</label>
        <textarea
          id="profile-bio"
          value={props.bio}
          onInput={(event) => props.onEdit("bio", event.currentTarget.value)}
        />
      </p>
    </form>
    <p role="status" aria-label="Save status">
      {props.status}
    </p>
    <ul aria-label="Saved profile">
      <li>{Reactive.map(props.answer, (answer) => `Name: ${answer.saved.name}`)}</li>
      <li>{Reactive.map(props.answer, (answer) => `Email: ${answer.saved.email}`)}</li>
      <li>{Reactive.map(props.answer, (answer) => `Phone: ${answer.saved.phone}`)}</li>
      <li>{Reactive.map(props.answer, (answer) => `City: ${answer.saved.city}`)}</li>
      <li>{Reactive.map(props.answer, (answer) => `Bio: ${answer.saved.bio}`)}</li>
    </ul>
  </main>
))
