import { Effect, Schema } from "effect"
import { For, Props, UiState, compose, withProps, withStore } from "spar"
import type { Reactive } from "spar"

import { Change, FieldName, ProfileStore, Seed } from "./ProfileStore.ts"

type Seeded = {
  readonly seed: Reactive.Reactive<typeof Seed.Type>
  readonly onField: (change: typeof Change.Type) => Effect.Effect<void>
}

const withFields = Effect.fnUntraced(function* (props: Seeded) {
  const first = yield* props.seed.get
  const name = yield* UiState.make("name", Schema.String, first.profile.name)
  const email = yield* UiState.make("email", Schema.String, first.profile.email)
  const phone = yield* UiState.make("phone", Schema.String, first.profile.phone)
  const city = yield* UiState.make("city", Schema.String, first.profile.city)
  const bio = yield* UiState.make("bio", Schema.String, first.profile.bio)
  const states = { name, email, phone, city, bio }

  return {
    name,
    email,
    phone,
    city,
    bio,
    onEdit: (field: typeof FieldName.Type, value: string) => [
      UiState.set(states[field], value),
      props.onField({ field, value }),
    ],
  }
})

const Fields = compose(
  withProps({ seed: Props.Reactive(Seed) }),
  withStore(ProfileStore, (store) => ({ onField: store.commands.fieldChanged })),
  withFields,
)((props) => (
  <form aria-label="Profile">
    <label>
      Name
      <input
        type="text"
        value={props.name}
        onInput={(event) => props.onEdit("name", event.currentTarget.value)}
      />
    </label>
    <label>
      Email
      <input
        type="text"
        value={props.email}
        onInput={(event) => props.onEdit("email", event.currentTarget.value)}
      />
    </label>
    <label>
      Phone
      <input
        type="text"
        value={props.phone}
        onInput={(event) => props.onEdit("phone", event.currentTarget.value)}
      />
    </label>
    <label>
      City
      <input
        type="text"
        value={props.city}
        onInput={(event) => props.onEdit("city", event.currentTarget.value)}
      />
    </label>
    <label>
      Bio
      <textarea
        value={props.bio}
        onInput={(event) => props.onEdit("bio", event.currentTarget.value)}
      />
    </label>
  </form>
))

export const Profile = compose(
  withStore(ProfileStore, (store) => ({
    status: store.select.status,
    items: store.select.items,
    seeds: store.select.seeds,
  })),
)((props) => (
  <main>
    <h1>Profile</h1>
    <For each={props.seeds} by={(seed) => String(seed.rev)}>
      {(seed) => <Fields seed={seed} />}
    </For>
    <p role="status" aria-label="Save status">
      {props.status}
    </p>
    <ul aria-label="Saved profile">
      <For each={props.items} by={(item) => item}>
        {(item) => <li>{item}</li>}
      </For>
    </ul>
  </main>
))
