import { Effect, Schema, Stream } from "effect"
import {
  Events,
  For,
  Reactive,
  UiState,
  compose,
  withEffect,
  withHandlers,
  withStore,
  withUiState,
} from "spar"
import { startingProfile } from "./Profile.ts"
import { ProfileStore } from "./ProfileStore.ts"
import { ProfileServer } from "./server/ProfileServer.ts"

const keepIfSent = (field: UiState.UiState<string>, sent: string, answered: string) =>
  Effect.gen(function* () {
    const now = yield* field.get
    if (now === sent) {
      yield* UiState.set(field, answered)
    }
  })

export const ProfilePage = compose(
  withStore(ProfileStore, (store) => ({
    rows: store.select.rows,
    status: store.select.status,
    edited: store.commands.edited(),
    quiet: store.tasks.quiet(),
  })),
  withUiState("name", Schema.String, startingProfile.name),
  withUiState("email", Schema.String, startingProfile.email),
  withUiState("phone", Schema.String, startingProfile.phone),
  withUiState("city", Schema.String, startingProfile.city),
  withUiState("bio", Schema.String, startingProfile.bio),
  withHandlers((props) => ({
    onName: (typed: string) => [UiState.set(props.name, typed), props.edited, props.quiet],
    onEmail: (typed: string) => [UiState.set(props.email, typed), props.edited, props.quiet],
    onPhone: (typed: string) => [UiState.set(props.phone, typed), props.edited, props.quiet],
    onCity: (typed: string) => [UiState.set(props.city, typed), props.edited, props.quiet],
    onBio: (typed: string) => [UiState.set(props.bio, typed), props.edited, props.quiet],
  })),
  withEffect((props) =>
    Effect.gen(function* () {
      const store = yield* ProfileStore
      const server = yield* ProfileServer

      const saveNow = Effect.gen(function* () {
        yield* store.commands.saveStarted()
        const sent = {
          name: yield* props.name.get,
          email: yield* props.email.get,
          phone: yield* props.phone.get,
          city: yield* props.city.get,
          bio: yield* props.bio.get,
        }
        const saved = yield* server.saveProfile(sent)
        yield* store.commands.saveAnswered(saved)
        yield* keepIfSent(props.name, sent.name, saved.name)
        yield* keepIfSent(props.email, sent.email, saved.email)
        yield* keepIfSent(props.phone, sent.phone, saved.phone)
        yield* keepIfSent(props.city, sent.city, saved.city)
        yield* keepIfSent(props.bio, sent.bio, saved.bio)
      })

      yield* Effect.forkScoped(
        Stream.runForEach(
          Stream.filter(store.select.due.changes, (count) => count > 0),
          () => saveNow,
        ),
      )
    }),
  ),
)((props) => (
  <section>
    <h1>Profile</h1>
    <form aria-label="Profile" onSubmit={Events.prevent([])}>
      <label>
        Name{" "}
        <input
          type="text"
          value={props.name}
          onInput={(event) => props.onName(event.currentTarget.value)}
        />
      </label>
      <label>
        Email{" "}
        <input
          type="text"
          value={props.email}
          onInput={(event) => props.onEmail(event.currentTarget.value)}
        />
      </label>
      <label>
        Phone{" "}
        <input
          type="text"
          value={props.phone}
          onInput={(event) => props.onPhone(event.currentTarget.value)}
        />
      </label>
      <label>
        City{" "}
        <input
          type="text"
          value={props.city}
          onInput={(event) => props.onCity(event.currentTarget.value)}
        />
      </label>
      <label>
        Bio{" "}
        <textarea value={props.bio} onInput={(event) => props.onBio(event.currentTarget.value)} />
      </label>
    </form>
    <p role="status" aria-label="Save status">
      {props.status}
    </p>
    <ul aria-label="Saved profile">
      <For each={props.rows} by={(row) => row.key}>
        {(row) => <li>{Reactive.map(row, (now) => now.text)}</li>}
      </For>
    </ul>
  </section>
))
