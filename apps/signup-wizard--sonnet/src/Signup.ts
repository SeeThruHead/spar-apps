import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { SignupStore } from "./SignupStore.ts"
import {
  AccountView,
  AlertView,
  CheckingView,
  CreatingView,
  PlanView,
  ReviewView,
  RootView,
  WelcomeView,
  WizardView,
} from "./SignupViews.tsx"

const Checking = View.connect(() => Effect.succeed({}))(CheckingView)

const Creating = View.connect(() => Effect.succeed({}))(CreatingView)

const AccountStep = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SignupStore

    return {
      username: store.select.username,
      email: store.select.email,
      onUsername: store.commands.usernameChanged,
      onEmail: store.commands.emailChanged,
      onContinue: store.commands.continueAccount(),
      checking: yield* pipe(store.select.checking, Reactive.when(Checking, {})),
    }
  }),
)(AccountView)

const PlanStep = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SignupStore

    return {
      free: store.select.free,
      team: store.select.team,
      business: store.select.business,
      onFree: store.commands.planChosen("Free"),
      onTeam: store.commands.planChosen("Team"),
      onBusiness: store.commands.planChosen("Business"),
      onBack: store.commands.backToAccount(),
      onContinue: store.commands.continuePlan(),
    }
  }),
)(PlanView)

const ReviewStep = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SignupStore

    return {
      username: store.select.username,
      email: store.select.email,
      plan: store.select.plan,
      onBack: store.commands.backToPlan(),
      onCreate: store.commands.createClicked(),
      creating: yield* pipe(store.select.creating, Reactive.when(Creating, {})),
    }
  }),
)(ReviewView)

const Wizard = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SignupStore

    return {
      label: store.select.label,
      account: yield* pipe(store.select.onAccount, Reactive.when(AccountStep, {})),
      plan: yield* pipe(store.select.onPlan, Reactive.when(PlanStep, {})),
      review: yield* pipe(store.select.onReview, Reactive.when(ReviewStep, {})),
      alerts: yield* pipe(
        store.select.errors,
        Reactive.mapBy(
          (message: string) => message,
          AlertView,
          (message) => ({ text: message }),
        ),
      ),
    }
  }),
)(WizardView)

const Welcome = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SignupStore

    return { username: store.select.username, accountId: store.select.accountId }
  }),
)(WelcomeView)

export const SignupRoot = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SignupStore

    return {
      wizard: yield* pipe(store.select.inWizard, Reactive.when(Wizard, {})),
      welcome: yield* pipe(store.select.done, Reactive.when(Welcome, {})),
    }
  }),
)(RootView)
