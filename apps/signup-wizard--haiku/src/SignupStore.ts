import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Accounts } from "./server/Accounts.ts"

export const Plan = Schema.Literals(["Free", "Team", "Business"])

const Step = Schema.Literals(["account", "plan", "review", "done"])

const State = Schema.Struct({
  step: Step,
  checking: Schema.Boolean,
  taken: Schema.NullOr(Schema.String),
  username: Schema.String,
  email: Schema.String,
  plan: Schema.NullOr(Plan),
  creating: Schema.Boolean,
  accountId: Schema.NullOr(Schema.String),
})

type State = typeof State.Type

const initialState: State = {
  step: "account",
  checking: false,
  taken: null,
  username: "",
  email: "",
  plan: null,
  creating: false,
  accountId: null,
}

const Check = Schema.Struct({ username: Schema.String, email: Schema.String })

const Answer = Schema.Struct({
  username: Schema.String,
  email: Schema.String,
  free: Schema.Boolean,
})

const Created = Schema.Struct({ id: Schema.String })

export class SignupStore extends Store.Tag<SignupStore>()("signup/Wizard", {
  state: State,
  initialState,
  actions: {
    checkRequested: Store.action(
      Check,
      (state: State): State => ({ ...state, checking: true, taken: null }),
      (state) => (state.checking ? "A username check is already running" : null),
    ),
    checkAnswered: Store.action(
      Answer,
      (state: State, answer): State =>
        answer.free
          ? {
              ...state,
              checking: false,
              taken: null,
              step: "plan",
              username: answer.username,
              email: answer.email,
            }
          : { ...state, checking: false, taken: answer.username },
      (state) => (state.checking ? null : "No username check is running"),
    ),
    planPicked: Store.action(Plan, (state: State, plan): State => ({ ...state, plan })),
    planContinued: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, step: "review" }),
      (state) => (state.plan === null ? "Choose a plan" : null),
    ),
    backToAccount: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, step: "account" }),
    ),
    backToPlan: Store.action(Schema.Void, (state: State): State => ({ ...state, step: "plan" })),
    createRequested: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, creating: true }),
      (state) => (state.creating ? "Your account is already being created" : null),
    ),
    created: Store.action(
      Created,
      (state: State, { id }): State => ({
        ...state,
        creating: false,
        step: "done",
        accountId: id,
      }),
    ),
  },
  selectors: {
    step: Store.selector(Step, (state: State) => state.step),
    checking: Store.selector(Schema.Boolean, (state: State) => state.checking),
    creating: Store.selector(Schema.Boolean, (state: State) => state.creating),
    taken: Store.selector(Schema.NullOr(Schema.String), (state: State) => state.taken),
    username: Store.selector(Schema.String, (state: State) => state.username),
    email: Store.selector(Schema.String, (state: State) => state.email),
    plan: Store.selector(Schema.NullOr(Plan), (state: State) => state.plan),
    accountId: Store.selector(Schema.NullOr(Schema.String), (state: State) => state.accountId),
  },
}) {}

export const checkingUsername = Store.after(
  SignupStore.actions.checkRequested,
  Effect.fnUntraced(function* (check, _state: State, send) {
    const accounts = yield* Accounts
    const free = yield* accounts.available(check.username)

    yield* send(SignupStore.actions.checkAnswered, {
      username: check.username,
      email: check.email,
      free,
    })
  }),
)

export const registeringAccount = Store.after(
  SignupStore.actions.createRequested,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const accounts = yield* Accounts
    const account = yield* accounts.register({
      username: state.username,
      email: state.email,
      plan: state.plan ?? "",
    })

    yield* send(SignupStore.actions.created, { id: account.id })
  }),
)
