import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { SubmitButton, TextField } from "@spar/ui"

export const AlertView = View.make(
  "AlertView",
  { text: Props.Reactive(Schema.String) },
  (props) => <p role="alert">{props.text}</p>,
)

export const StatusView = View.make(
  "StatusView",
  { name: Schema.String, text: Props.Reactive(Schema.String) },
  (props) => (
    <p role="status" aria-label={props.name}>
      {props.text}
    </p>
  ),
)

export const AccountView = View.make(
  "AccountView",
  {
    username: Form.Field(Schema.String),
    email: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onSubmit: Props.Action,
    checking: Props.Element,
    taken: Props.Element,
  },
  (props) => (
    <form aria-label="Account" onSubmit={Events.prevent(props.onSubmit)}>
      <TextField
        id="username"
        label="Username"
        hint="Three to twelve characters"
        type="text"
        field={props.username}
      />
      <TextField
        id="email"
        label="Email"
        hint="Where we reach you"
        type="text"
        field={props.email}
      />
      {props.checking}
      {props.taken}
      <SubmitButton label="Continue" busy={props.busy} />
    </form>
  ),
)

export const PlanView = View.make(
  "PlanView",
  {
    free: Props.Reactive(Schema.Boolean),
    team: Props.Reactive(Schema.Boolean),
    business: Props.Reactive(Schema.Boolean),
    chooseFree: Props.Action,
    chooseTeam: Props.Action,
    chooseBusiness: Props.Action,
    onBack: Props.Action,
    onContinue: Props.Action,
    alert: Props.Element,
  },
  (props) => (
    <form aria-label="Plan" onSubmit={Events.prevent(props.onContinue)}>
      <div role="radiogroup" aria-label="Plan">
        <label>
          <input
            type="radio"
            name="plan"
            value="free"
            checked={props.free}
            onChange={props.chooseFree}
          />{" "}
          Free
        </label>
        <label>
          <input
            type="radio"
            name="plan"
            value="team"
            checked={props.team}
            onChange={props.chooseTeam}
          />{" "}
          Team
        </label>
        <label>
          <input
            type="radio"
            name="plan"
            value="business"
            checked={props.business}
            onChange={props.chooseBusiness}
          />{" "}
          Business
        </label>
      </div>
      {props.alert}
      <button type="button" onClick={props.onBack}>
        Back
      </button>
      <button type="submit">Continue</button>
    </form>
  ),
)

export const ReviewView = View.make(
  "ReviewView",
  {
    username: Props.Reactive(Schema.String),
    email: Props.Reactive(Schema.String),
    plan: Props.Reactive(Schema.String),
    creating: Props.Element,
    onBack: Props.Action,
    onCreate: Props.Action,
  },
  (props) => (
    <section aria-label="Review">
      <dl>
        <dt>Username</dt>
        <dd>{props.username}</dd>
        <dt>Email</dt>
        <dd>{props.email}</dd>
        <dt>Plan</dt>
        <dd>{props.plan}</dd>
      </dl>
      {props.creating}
      <button type="button" onClick={props.onBack}>
        Back
      </button>
      <button type="button" onClick={props.onCreate}>
        Create account
      </button>
    </section>
  ),
)

export const WelcomeView = View.make(
  "WelcomeView",
  {
    username: Props.Reactive(Schema.String),
    accountId: Props.Reactive(Schema.String),
  },
  (props) => (
    <div>
      <h2>Welcome, {props.username}</h2>
      <p>Account {props.accountId}</p>
    </div>
  ),
)

export const SignupView = View.make(
  "SignupView",
  {
    status: Props.Element,
    account: Props.Element,
    plan: Props.Element,
    review: Props.Element,
    welcome: Props.Element,
  },
  (props) => (
    <main>
      <h1>Create your account</h1>
      {props.status}
      {props.account}
      {props.plan}
      {props.review}
      {props.welcome}
    </main>
  ),
)
