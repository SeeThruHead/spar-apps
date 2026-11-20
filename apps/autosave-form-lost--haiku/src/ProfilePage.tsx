import { Effect, Schema } from "effect"
import { Events, Reactive, UiState, compose } from "spar"
import { ProfileStore } from "./ProfileStore.ts"
import { starting } from "./profile.ts"

const withProfile = Effect.fnUntraced(function* () {
  const store = yield* ProfileStore
  const name = yield* UiState.make("name", Schema.String, starting.name)
  const email = yield* UiState.make("email", Schema.String, starting.email)
  const phone = yield* UiState.make("phone", Schema.String, starting.phone)
  const city = yield* UiState.make("city", Schema.String, starting.city)
  const bio = yield* UiState.make("bio", Schema.String, starting.bio)

  return {
    name,
    email,
    phone,
    city,
    bio,
    status: store.select.status,
    nameLine: Reactive.map(store.select.saved, (saved) => `Name: ${saved.name}`),
    emailLine: Reactive.map(store.select.saved, (saved) => `Email: ${saved.email}`),
    phoneLine: Reactive.map(store.select.saved, (saved) => `Phone: ${saved.phone}`),
    cityLine: Reactive.map(store.select.saved, (saved) => `City: ${saved.city}`),
    bioLine: Reactive.map(store.select.saved, (saved) => `Bio: ${saved.bio}`),
    onName: (text: string) => [
      UiState.set(name, text),
      store.commands.edited({ field: "name", value: text }),
    ],
    onEmail: (text: string) => [
      UiState.set(email, text),
      store.commands.edited({ field: "email", value: text }),
    ],
    onPhone: (text: string) => [
      UiState.set(phone, text),
      store.commands.edited({ field: "phone", value: text }),
    ],
    onCity: (text: string) => [
      UiState.set(city, text),
      store.commands.edited({ field: "city", value: text }),
    ],
    onBio: (text: string) => [
      UiState.set(bio, text),
      store.commands.edited({ field: "bio", value: text }),
    ],
  }
})

export const ProfilePage = compose(withProfile)((props) => (
  <main>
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
      <li>{props.nameLine}</li>
      <li>{props.emailLine}</li>
      <li>{props.phoneLine}</li>
      <li>{props.cityLine}</li>
      <li>{props.bioLine}</li>
    </ul>
  </main>
))
