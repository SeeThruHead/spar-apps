import { Effect, Schema, Stream } from "effect"
import { Events, Reactive, UiState, compose, withEffect, withHandlers, withStore, withUiState } from "spar"
import { ProfileStore } from "./ProfileStore.ts"
import { startingProfile } from "./profile.ts"

export const ProfilePage = compose(
  withStore(ProfileStore, (store) => ({
    saved: store.select.saved,
    status: store.select.status,
    dirty: store.select.dirty,
    seq: store.select.seq,
    onEdited: store.commands.edited,
  })),
  withUiState("name", Schema.String, startingProfile.name),
  withUiState("email", Schema.String, startingProfile.email),
  withUiState("phone", Schema.String, startingProfile.phone),
  withUiState("city", Schema.String, startingProfile.city),
  withUiState("bio", Schema.String, startingProfile.bio),
  withUiState("applied", Schema.Finite, 0),
  withHandlers((props) => ({
    onName: (typed: string) => [
      UiState.set(props.name, typed),
      props.onEdited({ field: "name", value: typed }),
    ],
    onEmail: (typed: string) => [
      UiState.set(props.email, typed),
      props.onEdited({ field: "email", value: typed }),
    ],
    onPhone: (typed: string) => [
      UiState.set(props.phone, typed),
      props.onEdited({ field: "phone", value: typed }),
    ],
    onCity: (typed: string) => [
      UiState.set(props.city, typed),
      props.onEdited({ field: "city", value: typed }),
    ],
    onBio: (typed: string) => [
      UiState.set(props.bio, typed),
      props.onEdited({ field: "bio", value: typed }),
    ],
    nameLine: Reactive.map(props.saved, (saved) => `Name: ${saved.name}`),
    emailLine: Reactive.map(props.saved, (saved) => `Email: ${saved.email}`),
    phoneLine: Reactive.map(props.saved, (saved) => `Phone: ${saved.phone}`),
    cityLine: Reactive.map(props.saved, (saved) => `City: ${saved.city}`),
    bioLine: Reactive.map(props.saved, (saved) => `Bio: ${saved.bio}`),
  })),
  withEffect((props) =>
    Stream.runForEach(props.seq.changes, (seq) =>
      Effect.gen(function* () {
        const applied = yield* props.applied.get
        const dirty = yield* props.dirty.get
        const saved = yield* props.saved.get

        if (seq === applied || dirty) return

        yield* UiState.set(props.applied, seq)
        yield* UiState.set(props.name, saved.name)
        yield* UiState.set(props.email, saved.email)
        yield* UiState.set(props.phone, saved.phone)
        yield* UiState.set(props.city, saved.city)
        yield* UiState.set(props.bio, saved.bio)
      }),
    ),
  ),
)((props) => (
  <main>
    <h1>Profile</h1>
    <form aria-label="Profile" onSubmit={Events.prevent([])}>
      <label>
        <span>Name</span>
        <input type="text" value={props.name} onInput={(event) => props.onName(event.currentTarget.value)} />
      </label>
      <label>
        <span>Email</span>
        <input type="text" value={props.email} onInput={(event) => props.onEmail(event.currentTarget.value)} />
      </label>
      <label>
        <span>Phone</span>
        <input type="text" value={props.phone} onInput={(event) => props.onPhone(event.currentTarget.value)} />
      </label>
      <label>
        <span>City</span>
        <input type="text" value={props.city} onInput={(event) => props.onCity(event.currentTarget.value)} />
      </label>
      <label>
        <span>Bio</span>
        <textarea value={props.bio} onInput={(event) => props.onBio(event.currentTarget.value)} />
      </label>
    </form>
    <p role="status" aria-label="Save status">
      {props.status}
    </p>
    <ul aria-label="Saved profile">
      <li>{props.nameLine}</li>
      <li>{props.emailLine}</li>
      <li>{props.phoneLine}</li>
      <li>{props.cityLine}</li>
      <li>{props.bioLine}</li>
    </ul>
  </main>
))
