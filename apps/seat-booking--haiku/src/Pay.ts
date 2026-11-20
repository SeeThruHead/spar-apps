import { Effect, Schema, pipe } from "effect"
import { Form, Reactive, View } from "spar"
import { BookingStore } from "./BookingStore.ts"
import { BookedView, ExpiredView, HoldView, PayView } from "./PayView.tsx"

const Payment = Schema.Struct({
  nameOnCard: Schema.String.check(
    Schema.makeFilter((name) => name.trim().length > 0 || "Name on card is required"),
  ),
  cardNumber: Schema.String.check(
    Schema.makeFilter(
      (number) => /^\d{16}$/.test(number.replace(/ /g, "")) || "Card number must be 16 digits",
    ),
  ),
})

const HoldPanel = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* BookingStore
    const form = yield* Form.make(Payment, { nameOnCard: "", cardNumber: "" })
    const paying = Reactive.map(store.select.phase, (phase) => phase === "paying")

    return {
      seats: store.select.heldText,
      total: store.select.totalText,
      timeLeft: store.select.timeLeft,
      processing: store.select.processing,
      name: form.field("nameOnCard"),
      card: form.field("cardNumber"),
      payDisabled: paying,
      releaseDisabled: paying,
      onPay: form.submit(({ nameOnCard, cardNumber }) =>
        store.commands.paid({ nameOnCard, cardNumber }),
      ),
      onRelease: store.commands.released(),
    }
  }),
)(HoldView)

export const PayPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* BookingStore

    return {
      holding: yield* pipe(
        Reactive.map(store.select.phase, (phase) => phase === "holding" || phase === "paying"),
        Reactive.when(HoldPanel, {}),
      ),
      booked: yield* pipe(
        Reactive.map(store.select.phase, (phase) => phase === "booked"),
        Reactive.when(BookedView, {
          reference: store.select.referenceText,
          seats: store.select.heldText,
          onAgain: store.commands.choosingAgain(),
        }),
      ),
      expired: yield* pipe(
        Reactive.map(store.select.phase, (phase) => phase === "expired"),
        Reactive.when(ExpiredView, { onAgain: store.commands.choosingAgain() }),
      ),
    }
  }),
)(PayView)
