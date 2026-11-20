import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { ContactForm } from "./ContactForm.ts"
import { ContactStore } from "./ContactStore.ts"
import { PageView, ThankYouView } from "./ContactPageView.tsx"

const ThankYou = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ContactStore

    return {
      reference: store.select.reference,
      onAgain: store.commands.again(),
    }
  }),
)(ThankYouView)

export const ContactPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ContactStore

    const form = yield* pipe(
      Reactive.map(store.select.done, (done) => !done),
      Reactive.when(ContactForm, {}),
    )
    const thanks = yield* pipe(store.select.done, Reactive.when(ThankYou, {}))

    return { form, thanks }
  }),
)(PageView)
