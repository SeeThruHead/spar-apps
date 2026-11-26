import { Schema } from "effect"
import { Events, Reactive, UiState, compose, withEffect, withStore, withUiState } from "spar"
import { autosave } from "./ProfileAutosave.ts"
import { ProfileStore } from "./ProfileStore.ts"
import { startingProfile } from "./profile.ts"

export const ProfilePage = compose(
  withStore(ProfileStore, (store) => ({
    saved: store.select.saved,
    status: store.select.status,
    changed: store.commands.edited(),
  })),
  withUiState("name", Schema.String, startingProfile.name),
  withUiState("email", Schema.String, startingProfile.email),
  withUiState("phone", Schema.String, startingProfile.phone),
  withUiState("city", Schema.String, startingProfile.city),
  withUiState("bio", Schema.String, startingProfile.bio),
  withEffect((props) => autosave(props)),
)((props) => (
  <section>
    <h1>Profile</h1>
    <form aria-label="Profile" onSubmit={Events.prevent([])}>
      <p>
        <span id="name-label">Name</span>{" "}
        <input
          id="name"
          type="text"
          aria-labelledby="name-label"
          value={props.name}
          onInput={(event) => [UiState.set(props.name, event.currentTarget.value), props.changed]}
        />
      </p>
      <p>
        <span id="email-label">Email</span>{" "}
        <input
          id="email"
          type="text"
          aria-labelledby="email-label"
          value={props.email}
          onInput={(event) => [UiState.set(props.email, event.currentTarget.value), props.changed]}
        />
      </p>
      <p>
        <span id="phone-label">Phone</span>{" "}
        <input
          id="phone"
          type="text"
          aria-labelledby="phone-label"
          value={props.phone}
          onInput={(event) => [UiState.set(props.phone, event.currentTarget.value), props.changed]}
        />
      </p>
      <p>
        <span id="city-label">City</span>{" "}
        <input
          id="city"
          type="text"
          aria-labelledby="city-label"
          value={props.city}
          onInput={(event) => [UiState.set(props.city, event.currentTarget.value), props.changed]}
        />
      </p>
      <p>
        <span id="bio-label">Bio</span>{" "}
        <textarea
          id="bio"
          aria-labelledby="bio-label"
          value={props.bio}
          onInput={(event) => [UiState.set(props.bio, event.currentTarget.value), props.changed]}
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
  </section>
))
