import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Plan, SignupServer } from "./server/SignupServer.ts"

const Step = Schema.Literals(["account", "plan", "review", "done"])

type Step = typeof Step.Type

const State = Schema.Struct({
  step: Step,
  phase: Schema.Literals(["idle", "checking", "creating"]),
  username: Schema.String,
  email: Schema.String,
  plan: Schema.NullOr(Plan),
  taken: Schema.NullOr(Schema.String),
  accountId: Schema.NullOr(Schema.String),
})

type State = typeof State.Type

const initialState: State = {
  step: "account",
  phase: "idle",
  username: "",
  email: "",
  plan: null,
  taken: null,
  accountId: null,
}

const Credentials = Schema.Struct({ username: Schema.String, email: Schema.String })

const stepNumber = (step: Step): number => (step === "account" ? 1 : step === "plan" ? 2 : 3)

const planName = (plan: Plan): string => (plan === "free" ? "Free" : plan === "team" ? "Team" : "Business")

export class SignupStore extends Store.Tag<SignupStore>()("signup/SignupStore", {
  state: State,
  initialState,
  actions: {
    checkStarted: Store.action(
      Credentials,
      (state: State, credentials): State => ({
        ...state,
        username: credentials.username,
        email: credentials.email,
        phase: "checking",
        taken: null,
      }),
      (state) =>
        state.step !== "account"
          ? "The account step is not showing"
          : state.phase !== "idle"
            ? "A check is already running"
            : null,
    ),
    checkFinished: Store.action(
      Schema.Struct({ username: Schema.String, free: Schema.Boolean }),
      (state: State, answer): State =>
        answer.free
          ? { ...state, phase: "idle", step: "plan" }
          : { ...state, phase: "idle", taken: answer.username },
      (state) => (state.phase === "checking" ? null : "No check is running"),
    ),
    planChosen: Store.action(
      Plan,
      (state: State, plan): State => ({ ...state, plan }),
      (state) => (state.step === "plan" ? null : "The plan step is not showing"),
    ),
    continued: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, step: "review" }),
      (state) =>
        state.step !== "plan"
          ? "The plan step is not showing"
          : state.plan === null
            ? "Choose a plan"
            : null,
    ),
    backToAccount: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, step: "account" }),
      (state) => (state.step === "plan" ? null : "The plan step is not showing"),
    ),
    backToPlan: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, step: "plan" }),
      (state) =>
        state.step !== "review"
          ? "The review step is not showing"
          : state.phase !== "idle"
            ? "A registration is running"
            : null,
    ),
    registrationStarted: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, phase: "creating" }),
      (state) =>
        state.step !== "review"
          ? "The review step is not showing"
          : state.phase !== "idle"
            ? "A registration is already running"
            : null,
    ),
    registrationFinished: Store.action(
      Schema.String,
      (state: State, accountId): State => ({ ...state, phase: "idle", step: "done", accountId }),
      (state) => (state.phase === "creating" ? null : "No registration is running"),
    ),
  },
  selectors: {
    step: Store.selector(Step, (state: State) => state.step),
    stepLabel: Store.selector(
      Schema.String,
      (state: State) => `Step ${stepNumber(state.step)} of 3`,
    ),
    checking: Store.selector(Schema.Boolean, (state: State) => state.phase === "checking"),
    creating: Store.selector(Schema.Boolean, (state: State) => state.phase === "creating"),
    takenMessage: Store.selector(Schema.String, (state: State) =>
      state.taken === null ? "" : `${state.taken} is taken`,
    ),
    username: Store.selector(Schema.String, (state: State) => state.username),
    email: Store.selector(Schema.String, (state: State) => state.email),
    plan: Store.selector(Schema.NullOr(Plan), (state: State) => state.plan),
    planLabel: Store.selector(Schema.String, (state: State) =>
      state.plan === null ? "" : planName(state.plan),
    ),
    accountId: Store.selector(Schema.String, (state: State) => state.accountId ?? ""),
  },
}) {}

export const signupReactions = [
  Store.after(
    SignupStore.actions.checkStarted,
    Effect.fnUntraced(function* (credentials, _state: State, send) {
      const server = yield* SignupServer
      const free = yield* server.available(credentials.username)

      yield* send(SignupStore.actions.checkFinished, { username: credentials.username, free })
    }),
  ),
  Store.after(
    SignupStore.actions.registrationStarted,
    Effect.fnUntraced(function* (_payload, state: State, send) {
      const server = yield* SignupServer
      const plan = state.plan

      if (plan === null) return

      const registered = yield* server.register({
        username: state.username,
        email: state.email,
        plan,
      })

      yield* send(SignupStore.actions.registrationFinished, registered.id)
    }),
  ),
]
