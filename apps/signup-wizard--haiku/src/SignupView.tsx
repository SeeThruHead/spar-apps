import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { SubmitButton, TextField } from "@spar/ui"
import { Plan } from "./SignupStore.ts"

export const StatusView = View.make(
  "StatusView",
  { label: Schema.String, text: Schema.String },
  (props) => (
    <p role="status" aria-label={props.label}>
      {props.text}
    </p>
  ),
)

export const AlertView = View.make("AlertView", { text: Props.Reactive(Schema.String) }, (props) => (
  <p role="alert">{props.text}</p>
))

export const AccountView = View.make(
  "AccountView",
  {
    username: Form.Field(Schema.String),
    email: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    checking: Props.Element,
    taken: Props.Element,
    onSubmit: Props.Action,
  },
  (props) => (
    <div>
      <p role="status" aria-label="Step">
        Step 1 of 3
      </p>
      <form aria-label="Account" onSubmit={Events.prevent(props.onSubmit)}>
        <TextField id="username" label="Username" hint="" type="text" field={props.username} />
        <TextField id="email" label="Email" hint="" type="text" field={props.email} />
        <SubmitButton label="Continue" busy={props.busy} />
      </form>
      {props.checking}
      {props.taken}
    </div>
  ),
)

export const PlanView = View.make(
  "PlanView",
  {
    freeChecked: Props.Reactive(Schema.Boolean),
    teamChecked: Props.Reactive(Schema.Boolean),
    businessChecked: Props.Reactive(Schema.Boolean),
    onPick: Props.Callback(Plan),
    alert: Props.Element,
    onBack: Props.Action,
    onContinue: Props.Action,
  },
  (props) => (
    <form aria-label="Plan" onSubmit={Events.prevent(props.onContinue)}>
      <p role="status" aria-label="Step">
        Step 2 of 3
      </p>
      <div role="radiogroup" aria-label="Plan">
        <label>
          <input
            type="radio"
            name="plan"
            value="Free"
            checked={props.freeChecked}
            onChange={() => props.onPick("Free")}
          />
          Free
        </label>
        <label>
          <input
            type="radio"
            name="plan"
            value="Team"
            checked={props.teamChecked}
            onChange={() => props.onPick("Team")}
          />
          Team
        </label>
        <label>
          <input
            type="radio"
            name="plan"
            value="Business"
            checked={props.businessChecked}
            onChange={() => props.onPick("Business")}
          />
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
      <p role="status" aria-label="Step">
        Step 3 of 3
      </p>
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

export const DoneView = View.make(
  "DoneView",
  {
    heading: Props.Reactive(Schema.String),
    account: Props.Reactive(Schema.String),
  },
  (props) => (
    <section>
      <h2>{props.heading}</h2>
      <p>{props.account}</p>
    </section>
  ),
)

export const WizardView = View.make(
  "WizardView",
  {
    account: Props.Element,
    plan: Props.Element,
    review: Props.Element,
    done: Props.Element,
  },
  (props) => (
    <main>
      <h1>Create your account</h1>
      {props.account}
      {props.plan}
      {props.review}
      {props.done}
    </main>
  ),
)
