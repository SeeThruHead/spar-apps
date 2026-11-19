import { Schema } from "effect"
import { Events, Props, View } from "spar"

export const AlertView = View.make(
  "AlertView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <p role="alert">{text}</p>,
)

export const CheckingView = View.make("CheckingView", {}, () => (
  <p role="status" aria-label="Checking">
    Checking username
  </p>
))

export const CreatingView = View.make("CreatingView", {}, () => (
  <p role="status" aria-label="Creating">
    Creating your account
  </p>
))

export const AccountView = View.make(
  "AccountView",
  {
    username: Props.Reactive(Schema.String),
    email: Props.Reactive(Schema.String),
    onUsername: Props.Callback(Schema.String),
    onEmail: Props.Callback(Schema.String),
    onContinue: Props.Action,
    checking: Props.Element,
  },
  (props) => (
    <form aria-label="Account" onSubmit={Events.prevent(props.onContinue)}>
      <p>
        <label>
          Username
          <input
            type="text"
            value={props.username}
            onInput={(event) => props.onUsername(event.currentTarget.value)}
          />
        </label>
      </p>
      <p>
        <label>
          Email
          <input
            type="text"
            value={props.email}
            onInput={(event) => props.onEmail(event.currentTarget.value)}
          />
        </label>
      </p>
      <button type="submit">Continue</button>
      {props.checking}
    </form>
  ),
)

export const PlanView = View.make(
  "PlanView",
  {
    free: Props.Reactive(Schema.Boolean),
    team: Props.Reactive(Schema.Boolean),
    business: Props.Reactive(Schema.Boolean),
    onFree: Props.Action,
    onTeam: Props.Action,
    onBusiness: Props.Action,
    onBack: Props.Action,
    onContinue: Props.Action,
  },
  (props) => (
    <form aria-label="Plan" onSubmit={Events.prevent(props.onContinue)}>
      <div role="radiogroup" aria-label="Plan">
        <label>
          <input type="radio" name="plan" value="Free" checked={props.free} onClick={props.onFree} />
          Free
        </label>
        <label>
          <input type="radio" name="plan" value="Team" checked={props.team} onClick={props.onTeam} />
          Team
        </label>
        <label>
          <input
            type="radio"
            name="plan"
            value="Business"
            checked={props.business}
            onClick={props.onBusiness}
          />
          Business
        </label>
      </div>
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
    onBack: Props.Action,
    onCreate: Props.Action,
    creating: Props.Element,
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
      <button type="button" onClick={props.onBack}>
        Back
      </button>
      <button type="button" onClick={props.onCreate}>
        Create account
      </button>
      {props.creating}
    </section>
  ),
)

export const WizardView = View.make(
  "WizardView",
  {
    label: Props.Reactive(Schema.String),
    account: Props.Element,
    plan: Props.Element,
    review: Props.Element,
    alerts: Props.Element,
  },
  (props) => (
    <div class="wizard">
      <p role="status" aria-label="Step">
        {props.label}
      </p>
      {props.account}
      {props.plan}
      {props.review}
      <div class="alerts">{props.alerts}</div>
    </div>
  ),
)

export const WelcomeView = View.make(
  "WelcomeView",
  {
    username: Props.Reactive(Schema.String),
    accountId: Props.Reactive(Schema.String),
  },
  (props) => (
    <section class="welcome">
      <h2>Welcome, {props.username}</h2>
      <p>Account {props.accountId}</p>
    </section>
  ),
)

export const RootView = View.make(
  "RootView",
  { wizard: Props.Element, welcome: Props.Element },
  (props) => (
    <main>
      <h1>Create your account</h1>
      {props.wizard}
      {props.welcome}
    </main>
  ),
)
