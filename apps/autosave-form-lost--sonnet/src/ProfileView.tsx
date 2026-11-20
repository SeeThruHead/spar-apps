import { Schema } from "effect"
import { Events, Props, View } from "spar"
import { Edit } from "./ProfileStore.ts"

export const ProfileView = View.make(
  "ProfileView",
  {
    name: Props.Reactive(Schema.String),
    email: Props.Reactive(Schema.String),
    phone: Props.Reactive(Schema.String),
    city: Props.Reactive(Schema.String),
    bio: Props.Reactive(Schema.String),
    status: Props.Reactive(Schema.String),
    savedName: Props.Reactive(Schema.String),
    savedEmail: Props.Reactive(Schema.String),
    savedPhone: Props.Reactive(Schema.String),
    savedCity: Props.Reactive(Schema.String),
    savedBio: Props.Reactive(Schema.String),
    onEdit: Props.Callback(Edit),
  },
  (props) => (
    <main>
      <h1>Profile</h1>
      <form aria-label="Profile" onSubmit={Events.prevent([])}>
        <label>
          <span>Name</span>
          <input
            type="text"
            aria-label="Name"
            value={props.name}
            onInput={(event) => props.onEdit({ field: "name", value: event.currentTarget.value })}
          />
        </label>
        <label>
          <span>Email</span>
          <input
            type="text"
            aria-label="Email"
            value={props.email}
            onInput={(event) => props.onEdit({ field: "email", value: event.currentTarget.value })}
          />
        </label>
        <label>
          <span>Phone</span>
          <input
            type="text"
            aria-label="Phone"
            value={props.phone}
            onInput={(event) => props.onEdit({ field: "phone", value: event.currentTarget.value })}
          />
        </label>
        <label>
          <span>City</span>
          <input
            type="text"
            aria-label="City"
            value={props.city}
            onInput={(event) => props.onEdit({ field: "city", value: event.currentTarget.value })}
          />
        </label>
        <label>
          <span>Bio</span>
          <textarea
            aria-label="Bio"
            value={props.bio}
            onInput={(event) => props.onEdit({ field: "bio", value: event.currentTarget.value })}
          />
        </label>
      </form>
      <p role="status" aria-label="Save status">
        {props.status}
      </p>
      <ul aria-label="Saved profile">
        <li>{props.savedName}</li>
        <li>{props.savedEmail}</li>
        <li>{props.savedPhone}</li>
        <li>{props.savedCity}</li>
        <li>{props.savedBio}</li>
      </ul>
    </main>
  ),
)
