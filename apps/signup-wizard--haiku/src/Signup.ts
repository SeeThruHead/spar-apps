import { Effect, Option, Schema, pipe } from "effect"
import { Form, Props, Reactive, Store, View } from "spar"
import { Plan, SignupStore } from "./SignupStore.ts"
import {
  AccountView,
  AlertView,
  DoneView,
  PlanView,
  ReviewView,
  StatusView,
  WizardView,
} from "./SignupView.tsx"

const Draft = Schema.Struct({
  username: Schema.String.check(
    Schema.makeFilter(
      (name) =>
        /^[a-z0-9]{3,12}$/.test(name) || "Username must be 3 to 12 lower-case letters or digits",
    ),
  ),
  email: Schema.String.check(
    Schema.makeFilter((address) => address.includes("@") || "Email must contain @"),
  ),
})

const StatusNotice = View.taking({ label: Schema.String, text: Schema.String }, (outer) =>
  Effect.succeed(outer),
)(StatusView)

const AlertNotice = View.taking({ text: Props.Reactive(Schema.String) }, (outer) =>
  Effect.succeed(outer),
)(AlertView)

const AccountOuter = {
  username: Form.Field(Schema.String),
  email: Form.Field(Schema.String),
  busy: Props.Reactive(Schema.Boolean),
  checking: Props.Reactive(Schema.Boolean),
  takenShown: Props.Reactive(Schema.Boolean),
  takenText: Props.Reactive(Schema.String),
  onSubmit: Props.Action,
}

const AccountStep = View.taking(
  AccountOuter,
  Effect.fnUntraced(function* (outer) {
    const checking = yield* pipe(
      outer.checking,
      Reactive.when(StatusNotice, { label: "Checking", text: "Checking username" }),
    )
    const taken = yield* pipe(
      outer.takenShown,
      Reactive.when(AlertNotice, { text: outer.takenText }),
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

const PlanOuter = {
  plan: Props.Reactive(Schema.NullOr(Plan)),
  refusedShown: Props.Reactive(Schema.Boolean),
  refusedText: Props.Reactive(Schema.String),
  onPick: Props.Callback(Plan),
  onBack: Props.Action,
  onContinue: Props.Action,
}

const PlanStep = View.taking(
  PlanOuter,
  Effect.fnUntraced(function* (outer) {
    const alert = yield* pipe(
      outer.refusedShown,
      Reactive.when(AlertNotice, { text: outer.refusedText }),
    )

    return {
      freeChecked: Reactive.map(outer.plan, (chosen) => chosen === "Free"),
      teamChecked: Reactive.map(outer.plan, (chosen) => chosen === "Team"),
      businessChecked: Reactive.map(outer.plan, (chosen) => chosen === "Business"),
      onPick: outer.onPick,
      alert,
      onBack: outer.onBack,
      onContinue: outer.onContinue,
    }
  }),
)(PlanView)

const ReviewOuter = {
  username: Props.Reactive(Schema.String),
  email: Props.Reactive(Schema.String),
  plan: Props.Reactive(Schema.String),
  creating: Props.Reactive(Schema.Boolean),
  onBack: Props.Action,
  onCreate: Props.Action,
}

const ReviewStep = View.taking(
  ReviewOuter,
  Effect.fnUntraced(function* (outer) {
    const creating = yield* pipe(
      outer.creating,
      Reactive.when(StatusNotice, { label: "Creating", text: "Creating your account" }),
    )

    return {
      username: outer.username,
      email: outer.email,
      plan: outer.plan,
      creating,
      onBack: outer.onBack,
      onCreate: outer.onCreate,
    }
  }),
)(ReviewView)

const DoneStep = View.taking(
  {
    heading: Props.Reactive(Schema.String),
    account: Props.Reactive(Schema.String),
  },
  (outer) => Effect.succeed(outer),
)(DoneView)

const refusedReason = (refusal: Option.Option<Store.Refusal>): string =>
  Option.match(refusal, {
    onNone: () => "",
    onSome: (found) => found.reason,
  })

export const WizardPanel = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SignupStore
    const form = yield* Form.make(Draft, { username: "", email: "" })

    const account = yield* pipe(
      Reactive.map(store.select.step, (step) => step === "account"),
      Reactive.when(AccountStep, {
        username: form.field("username"),
        email: form.field("email"),
        busy: store.select.checking,
        checking: store.select.checking,
        takenShown: Reactive.map(store.select.taken, (taken) => taken !== null),
        takenText: Reactive.map(store.select.taken, (taken) => `${taken ?? ""} is taken`),
        onSubmit: form.submit(({ username, email }) =>
          store.commands.checkRequested({ username, email }),
        ),
      }),
    )

    const plan = yield* pipe(
      Reactive.map(store.select.step, (step) => step === "plan"),
      Reactive.when(PlanStep, {
        plan: store.select.plan,
        refusedShown: Reactive.map(store.refused, (refusal) => Option.isSome(refusal)),
        refusedText: Reactive.map(store.refused, refusedReason),
        onPick: store.commands.planPicked,
        onBack: store.commands.backToAccount(),
        onContinue: store.commands.planContinued(),
      }),
    )

    const review = yield* pipe(
      Reactive.map(store.select.step, (step) => step === "review"),
      Reactive.when(ReviewStep, {
        username: store.select.username,
        email: store.select.email,
        plan: Reactive.map(store.select.plan, (chosen) => chosen ?? ""),
        creating: store.select.creating,
        onBack: store.commands.backToPlan(),
        onCreate: store.commands.createRequested(),
      }),
    )

    const done = yield* pipe(
      Reactive.map(store.select.step, (step) => step === "done"),
      Reactive.when(DoneStep, {
        heading: Reactive.map(store.select.username, (name) => `Welcome, ${name}`),
        account: Reactive.map(store.select.accountId, (id) => `Account ${id ?? ""}`),
      }),
    )

    return { account, plan, review, done }
  }),
)(WizardView)
