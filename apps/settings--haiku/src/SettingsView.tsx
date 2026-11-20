import { Schema } from "effect"
import { Events, Props, View } from "spar"

export const BlankView = View.make("SettingsBlankView", {}, () => <div hidden />)

export const AlertView = View.make(
  "SettingsAlertView",
  { text: Props.Reactive(Schema.String) },
  (props) => <p role="alert">{props.text}</p>,
)

export const RootView = View.make(
  "SettingsRootView",
  { leaving: Props.Element, page: Props.Element },
  (props) => (
    <div class="settings-app">
      {props.leaving}
      {props.page}
    </div>
  ),
)

export const FrameView = View.make(
  "SettingsFrameView",
  {
    current: Schema.String,
    signedIn: Props.Reactive(Schema.String),
    profileHref: Schema.String,
    notificationsHref: Schema.String,
    sessionsHref: Schema.String,
    onProfile: Props.Action,
    onNotifications: Props.Action,
    onSessions: Props.Action,
    page: Props.Element,
  },
  (props) => (
    <div class="settings">
      <h1>Settings</h1>
      <p>{props.signedIn}</p>
      <nav aria-label="Settings">
        <a
          href={props.profileHref}
          aria-current={props.current === "profile" ? "page" : undefined}
          onClick={Events.prevent(props.onProfile)}
        >
          Profile
        </a>
        <a
          href={props.notificationsHref}
          aria-current={props.current === "notifications" ? "page" : undefined}
          onClick={Events.prevent(props.onNotifications)}
        >
          Notifications
        </a>
        <a
          href={props.sessionsHref}
          aria-current={props.current === "sessions" ? "page" : undefined}
          onClick={Events.prevent(props.onSessions)}
        >
          Sessions
        </a>
      </nav>
      {props.page}
    </div>
  ),
)

export const NotFoundView = View.make("SettingsNotFoundView", {}, () => (
  <div>
    <h2>Not found</h2>
    <p>There is no settings page here.</p>
  </div>
))

export const ProfileView = View.make(
  "SettingsProfileView",
  {
    displayName: Props.Reactive(Schema.String),
    email: Props.Reactive(Schema.String),
    bio: Props.Reactive(Schema.String),
    nameAlert: Props.Element,
    emailAlert: Props.Element,
    errorAlert: Props.Element,
    status: Props.Reactive(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onDisplayName: Props.Callback(Schema.String),
    onEmail: Props.Callback(Schema.String),
    onBio: Props.Callback(Schema.String),
    onSave: Props.Action,
  },
  (props) => (
    <div>
      <h2>Profile</h2>
      <form aria-label="Profile" onSubmit={Events.prevent(props.onSave)}>
        <label>
          Display name
          <input
            type="text"
            value={props.displayName}
            onInput={(event) => props.onDisplayName(event.currentTarget.value)}
          />
        </label>
        <label>
          Email
          <input
            type="text"
            value={props.email}
            onInput={(event) => props.onEmail(event.currentTarget.value)}
          />
        </label>
        <label>
          Bio
          <textarea value={props.bio} onInput={(event) => props.onBio(event.currentTarget.value)} />
        </label>
        {props.nameAlert}
        {props.emailAlert}
        {props.errorAlert}
        <button type="submit" disabled={props.busy}>
          Save profile
        </button>
      </form>
      <p role="status" aria-label="Save status">
        {props.status}
      </p>
    </div>
  ),
)

export const NotificationsView = View.make(
  "SettingsNotificationsView",
  {
    comments: Props.Reactive(Schema.Boolean),
    mentions: Props.Reactive(Schema.Boolean),
    weekly: Props.Reactive(Schema.Boolean),
    news: Props.Reactive(Schema.Boolean),
    status: Props.Reactive(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onComments: Props.Callback(Schema.Boolean),
    onMentions: Props.Callback(Schema.Boolean),
    onWeekly: Props.Callback(Schema.Boolean),
    onNews: Props.Callback(Schema.Boolean),
    onSave: Props.Action,
  },
  (props) => (
    <div>
      <h2>Notifications</h2>
      <form aria-label="Notifications" onSubmit={Events.prevent(props.onSave)}>
        <label>
          <input
            type="checkbox"
            role="switch"
            checked={props.comments}
            onChange={(event) => props.onComments(event.currentTarget.checked)}
          />
          Comments
        </label>
        <label>
          <input
            type="checkbox"
            role="switch"
            checked={props.mentions}
            onChange={(event) => props.onMentions(event.currentTarget.checked)}
          />
          Mentions
        </label>
        <label>
          <input
            type="checkbox"
            role="switch"
            checked={props.weekly}
            onChange={(event) => props.onWeekly(event.currentTarget.checked)}
          />
          Weekly summary
        </label>
        <label>
          <input
            type="checkbox"
            role="switch"
            checked={props.news}
            onChange={(event) => props.onNews(event.currentTarget.checked)}
          />
          Product news
        </label>
        <button type="submit" disabled={props.busy}>
          Save notifications
        </button>
      </form>
      <p role="status" aria-label="Save status">
        {props.status}
      </p>
    </div>
  ),
)

export const SessionsView = View.make(
  "SettingsSessionsView",
  {
    count: Props.Reactive(Schema.String),
    rows: Props.Element,
    revoke: Props.Element,
  },
  (props) => (
    <div>
      <h2>Sessions</h2>
      <p role="status" aria-label="Session count">
        {props.count}
      </p>
      <ul aria-label="Sessions">{props.rows}</ul>
      {props.revoke}
    </div>
  ),
)

export const SessionRowView = View.make(
  "SettingsSessionRowView",
  {
    device: Props.Reactive(Schema.String),
    place: Props.Reactive(Schema.String),
    note: Props.Reactive(Schema.String),
    button: Props.Element,
  },
  (props) => (
    <li>
      <span>{props.device}</span> <span>{props.place}</span> <span>{props.note}</span>{" "}
      {props.button}
    </li>
  ),
)

export const RevokeButtonView = View.make(
  "SettingsRevokeButtonView",
  {
    label: Props.Reactive(Schema.String),
    onRevoke: Props.Action,
  },
  (props) => (
    <button type="button" onClick={props.onRevoke}>
      {props.label}
    </button>
  ),
)

export const RevokeView = View.make(
  "SettingsRevokeView",
  {
    question: Props.Reactive(Schema.String),
    pending: Props.Reactive(Schema.Boolean),
    onRevoke: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <div>
      <p>{props.question}</p>
      <button type="button" disabled={props.pending} onClick={props.onRevoke}>
        Revoke
      </button>
      <button type="button" disabled={props.pending} onClick={props.onCancel}>
        Cancel
      </button>
    </div>
  ),
)

export const LeaveView = View.make(
  "SettingsLeaveView",
  {
    onLeave: Props.Action,
    onStay: Props.Action,
  },
  (props) => (
    <div>
      <p>You have unsaved changes. Leave this page?</p>
      <button type="button" onClick={props.onLeave}>
        Leave
      </button>
      <button type="button" onClick={props.onStay}>
        Stay
      </button>
    </div>
  ),
)
