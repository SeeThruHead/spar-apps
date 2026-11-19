import { Effect, Option, Schema, pipe } from "effect"
import { Form, Props, Reactive, View } from "spar"
import { SignupStore } from "./SignupStore.ts"
import {
  AccountView,
  AlertView,
  PlanView,
  ReviewView,
  SignupView,
  StatusView,
  WelcomeView,
} from "./SignupViews.tsx"

const Credentials = Schema.Struct({
  username: Schema.String.check(
    Schema.makeFilter(
      (text) =>
        /^[a-z0-9]{3,12}$/.test(text) || "Username must be 3 to 12 lower-case letters or digits",
    ),
  ),
  email: Schema.String.check(
    Schema.makeFilter((text) => text.includes("@") || "Email must contain @"),
  ),
})

const Alert = View.taking({ text: Props.Reactive(Schema.String) }, (outer) =>
  Effect.succeed(outer),
)(AlertView)

const Status = View.taking(
  { name: Schema.String, text: Props.Reactive(Schema.String) },
  (outer) => Effect.succeed(outer),
)(StatusView)

const AccountStep = View.taking(
  {
    username: Form.Field(Schema.String),
    email: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onSubmit: Props.Action,
  },
  Effect.fnUntraced(function* (outer) {
    const store = yield* SignupStore
    const checking = yield* pipe(
      store.select.checking,
      Reactive.when(Status, {
        name: "Checking",
        text: Reactive.succeed("Checking username"),
      }),
    )
    const taken = yield* pipe(
      Reactive.map(store.select.takenMessage, (now) => now !== ""),
      Reactive.when(Alert, { text: store.select.takenMessage }),
    )

    return {
      username: outer.username,
      email: outer.email,
      busy: outer.busy,
      onSubmit: outer.onSubmit,
      checking,
      taken,
    }
  }),
)(AccountView)

const PlanStep = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SignupStore
    const reason = Reactive.map(store.refused, (refused) =>
      Option.match(refused, {
        onNone: () => "",
        onSome: (refusal) => refusal.reason,
      }),
    )
    const alert = yield* pipe(
      Reactive.map(reason, (now) => now !== ""),
      Reactive.when(Alert, { text: reason }),
    )

    return {
      free: Reactive.map(store.select.plan, (now) => now === "free"),
      team: Reactive.map(store.select.plan, (now) => now === "team"),
      business: Reactive.map(store.select.plan, (now) => now === "business"),
      chooseFree: store.commands.planChosen("free"),
      chooseTeam: store.commands.planChosen("team"),
      chooseBusiness: store.commands.planChosen("business"),
      onBack: store.commands.backToAccount(),
      onContinue: store.commands.continued(),
      alert,
    }
  }),
)(PlanView)

const ReviewStep = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SignupStore
    const creating = yield* pipe(
      store.select.creating,
      Reactive.when(Status, {
        name: "Creating",
        text: Reactive.succeed("Creating your account"),
      }),
    )

    return {
      username: store.select.username,
      email: store.select.email,
      plan: store.select.planLabel,
      creating,
      onBack: store.commands.backToPlan(),
      onCreate: store.commands.registrationStarted(),
    }
  }),
)(ReviewView)

const WelcomeStep = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SignupStore

    return {
      username: store.select.username,
      accountId: store.select.accountId,
    }
  }),
)(WelcomeView)

export const Signup = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SignupStore
    const form = yield* Form.make(Credentials, { username: "", email: "" })
    const status = yield* pipe(
      Reactive.map(store.select.step, (now) => now !== "done"),
      Reactive.when(Status, { name: "Step", text: store.select.stepLabel }),
    )
    const account = yield* pipe(
      Reactive.map(store.select.step, (now) => now === "account"),
      Reactive.when(AccountStep, {
        username: form.field("username"),
        email: form.field("email"),
        busy: form.submitting,
        onSubmit: form.submit(({ username, email }) =>
          store.commands.checkStarted({ username, email }),
        ),
      }),
    )
    const plan = yield* pipe(
      Reactive.map(store.select.step, (now) => now === "plan"),
      Reactive.when(PlanStep, {}),
    )
    const review = yield* pipe(
      Reactive.map(store.select.step, (now) => now === "review"),
      Reactive.when(ReviewStep, {}),
    )
    const welcome = yield* pipe(
      Reactive.map(store.select.step, (now) => now === "done"),
      Reactive.when(WelcomeStep, {}),
    )

    return { status, account, plan, review, welcome }
  }),
)(SignupView)
