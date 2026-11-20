import { Schema } from "effect"
import { Events, Props, View } from "spar"

export const ProblemView = View.make(
  "ProblemView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <p role="alert">{text}</p>,
)

export const ProfilePageView = View.make("ProfilePageView", { form: Props.Element }, (props) => (
  <section>
    <h2>Profile</h2>
    {props.form}
  </section>
))

export const ProfileFormView = View.make(
  "ProfileFormView",
  {
    displayName: Props.Reactive(Schema.String),
    email: Props.Reactive(Schema.String),
    bio: Props.Reactive(Schema.String),
    saving: Props.Reactive(Schema.Boolean),
    status: Props.Reactive(Schema.String),
    problems: Props.Element,
    onDisplayName: Props.Callback(Schema.String),
    onEmail: Props.Callback(Schema.String),
    onBio: Props.Callback(Schema.String),
    onSubmit: Props.Action,
  },
  (props) => (
    <form aria-label="Profile" onSubmit={Events.prevent(props.onSubmit)}>
      <div class="field">
        <label for="profile-display-name">Display name</label>
        <input
          id="profile-display-name"
          type="text"
          value={props.displayName}
          onInput={(event) => props.onDisplayName(event.currentTarget.value)}
        />
      </div>
      <div class="field">
        <label for="profile-email">Email</label>
        <input
          id="profile-email"
          type="text"
          value={props.email}
          onInput={(event) => props.onEmail(event.currentTarget.value)}
        />
      </div>
      <div class="field">
        <label for="profile-bio">Bio</label>
        <textarea
          id="profile-bio"
          value={props.bio}
          onInput={(event) => props.onBio(event.currentTarget.value)}
        />
      </div>
      <div class="problems">{props.problems}</div>
      <button type="submit" disabled={props.saving}>
        Save profile
      </button>
      <p role="status" aria-label="Save status">
        {props.status}
      </p>
    </form>
  ),
)
