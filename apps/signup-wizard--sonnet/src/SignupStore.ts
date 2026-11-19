import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  step: Schema.Literals(["account", "plan", "review", "done"]),
  phase: Schema.Literals(["idle", "checking", "creating"]),
  username: Schema.String,
  email: Schema.String,
  plan: Schema.String,
  errors: Schema.Array(Schema.String),
  accountId: Schema.String,
})

type State = typeof State.Type

const initialState: State = {
  step: "account",
  phase: "idle",
  username: "",
  email: "",
  plan: "",
  errors: [],
  accountId: "",
}

const Checked = Schema.Struct({ username: Schema.String, free: Schema.Boolean })

const usernamePattern = /^[a-z0-9]{3,12}$/

const usernameMessage = "Username must be 3 to 12 lower-case letters or digits"

const emailMessage = "Email must contain @"

const validate = (state: State): ReadonlyArray<string> => [
  ...(usernamePattern.test(state.username) ? [] : [usernameMessage]),
  ...(state.email.includes("@") ? [] : [emailMessage]),
]

const onStep =
  (step: State["step"]) =>
  (state: State): string | null =>
    state.step !== step || state.phase !== "idle"
      ? `Not accepted on ${state.step} while ${state.phase}`
      : null

const labels: Record<State["step"], string> = {
  account: "Step 1 of 3",
  plan: "Step 2 of 3",
  review: "Step 3 of 3",
  done: "Step 3 of 3",
}

export class SignupStore extends Store.Tag<SignupStore>()("signup/SignupStore", {
  state: State,
  initialState,
  actions: {
    usernameChanged: Store.action(
      Schema.String,
      (state: State, username: string): State => ({ ...state, username }),
      onStep("account"),
    ),
    emailChanged: Store.action(
      Schema.String,
      (state: State, email: string): State => ({ ...state, email }),
      onStep("account"),
    ),
    continueAccount: Store.action(
      Schema.Void,
      (state: State): State => {
        const errors = validate(state)

        return errors.length > 0
          ? { ...state, errors }
          : { ...state, errors: [], phase: "checking" }
      },
      onStep("account"),
    ),
    availabilityChecked: Store.action(
      Checked,
      (state: State, checked: typeof Checked.Type): State =>
        checked.free
          ? { ...state, step: "plan", phase: "idle", errors: [] }
          : { ...state, phase: "idle", errors: [`${checked.username} is taken`] },
      (state, checked) =>
        state.step === "account" &&
        state.phase === "checking" &&
        state.username === checked.username
          ? null
          : "No matching username check is in progress",
    ),
    planChosen: Store.action(
      Schema.String,
      (state: State, plan: string): State => ({ ...state, plan, errors: [] }),
      onStep("plan"),
    ),
    continuePlan: Store.action(
      Schema.Void,
      (state: State): State =>
        state.plan === ""
          ? { ...state, errors: ["Choose a plan"] }
          : { ...state, step: "review", errors: [] },
      onStep("plan"),
    ),
    backToAccount: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, step: "account", errors: [] }),
      onStep("plan"),
    ),
    backToPlan: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, step: "plan", errors: [] }),
      onStep("review"),
    ),
    createClicked: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, phase: "creating", errors: [] }),
      onStep("review"),
    ),
    registered: Store.action(
      Schema.String,
      (state: State, accountId: string): State => ({
        ...state,
        step: "done",
        phase: "idle",
        accountId,
      }),
      (state) =>
        state.step === "review" && state.phase === "creating"
          ? null
          : "No registration is in progress",
    ),
  },
  selectors: {
    label: Store.selector(Schema.String, (state: State) => labels[state.step]),
    username: Store.selector(Schema.String, (state: State) => state.username),
    email: Store.selector(Schema.String, (state: State) => state.email),
    plan: Store.selector(Schema.String, (state: State) => state.plan),
    accountId: Store.selector(Schema.String, (state: State) => state.accountId),
    errors: Store.selector(Schema.Array(Schema.String), (state: State) => state.errors),
    onAccount: Store.selector(Schema.Boolean, (state: State) => state.step === "account"),
    onPlan: Store.selector(Schema.Boolean, (state: State) => state.step === "plan"),
    onReview: Store.selector(Schema.Boolean, (state: State) => state.step === "review"),
    inWizard: Store.selector(Schema.Boolean, (state: State) => state.step !== "done"),
    done: Store.selector(Schema.Boolean, (state: State) => state.step === "done"),
    checking: Store.selector(Schema.Boolean, (state: State) => state.phase === "checking"),
    creating: Store.selector(Schema.Boolean, (state: State) => state.phase === "creating"),
    free: Store.selector(Schema.Boolean, (state: State) => state.plan === "Free"),
    team: Store.selector(Schema.Boolean, (state: State) => state.plan === "Team"),
    business: Store.selector(Schema.Boolean, (state: State) => state.plan === "Business"),
  },
}) {}

export const checkUsername = Store.after(
  SignupStore.actions.continueAccount,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* Server

    if (validate(state).length > 0) return

    const free = yield* server.available(state.username)

    yield* send(SignupStore.actions.availabilityChecked, { username: state.username, free })
  }),
)

export const register = Store.after(
  SignupStore.actions.createClicked,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* Server
    const account = yield* server.register({
      username: state.username,
      email: state.email,
      plan: state.plan,
    })

    yield* send(SignupStore.actions.registered, account.id)
  }),
)
