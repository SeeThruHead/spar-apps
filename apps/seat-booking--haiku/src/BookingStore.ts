import { Effect, Schema } from "effect"
import { Router, Store } from "spar"
import { HOLD_SECONDS, LIMIT_NOTICE, MAX_CHOSEN, PRICE, clock, listed } from "./hall.ts"
import { home, payRoute } from "./routes.ts"
import { Server } from "./server/Server.ts"

const Phase = Schema.Literals(["choosing", "holding", "paying", "booked", "expired"])

const State = Schema.Struct({
  phase: Phase,
  chosen: Schema.Array(Schema.String),
  requesting: Schema.Boolean,
  notice: Schema.String,
  unavailable: Schema.Array(Schema.String),
  heldSeats: Schema.Array(Schema.String),
  holdId: Schema.String,
  secondsLeft: Schema.Finite,
  reference: Schema.String,
})

type State = typeof State.Type

const initialState: State = {
  phase: "choosing",
  chosen: [],
  requesting: false,
  notice: "",
  unavailable: [],
  heldSeats: [],
  holdId: "",
  secondsLeft: 0,
  reference: "",
}

const Granted = Schema.Struct({ holdId: Schema.String, seats: Schema.Array(Schema.String) })

const Refused = Schema.Struct({ taken: Schema.Array(Schema.String) })

const Card = Schema.Struct({ nameOnCard: Schema.String, cardNumber: Schema.String })

const choosing = (state: State): string | null => {
  if (state.phase !== "choosing") return "The seats are not being chosen now"
  if (state.requesting) return "A hold is already being asked for"
  return null
}

const holdable = (state: State): string | null => {
  const reason = choosing(state)

  if (reason !== null) return reason
  if (state.chosen.length === 0) return "Choose a seat first"
  return null
}

const waitingForHold = (state: State): string | null =>
  state.requesting ? null : "No hold was asked for"

const isHolding = (state: State): string | null =>
  state.phase === "holding" ? null : "The seats are not held"

const isPaying = (state: State): string | null =>
  state.phase === "paying" ? null : "No payment is in progress"

const canStartAgain = (state: State): string | null =>
  state.phase === "booked" || state.phase === "expired"
    ? null
    : "The seats are still held or being paid for"

const selectionText = (chosen: ReadonlyArray<string>): string => {
  if (chosen.length === 0) return "No seats chosen"
  if (chosen.length === 1) return `1 seat: ${listed(chosen)}`
  return `${chosen.length} seats: ${listed(chosen)}`
}

export class BookingStore extends Store.Tag<BookingStore>()("seats/Booking", {
  state: State,
  initialState,
  actions: {
    seatPressed: Store.action(
      Schema.String,
      (state: State, seat: string): State => {
        if (state.chosen.includes(seat))
          return { ...state, chosen: state.chosen.filter((other) => other !== seat), notice: "" }
        if (state.chosen.length >= MAX_CHOSEN) return { ...state, notice: LIMIT_NOTICE }
        return { ...state, chosen: [...state.chosen, seat], notice: "" }
      },
      choosing,
    ),
    holdRequested: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, requesting: true, notice: "" }),
      holdable,
    ),
    holdGranted: Store.action(
      Granted,
      (state: State, granted): State => ({
        ...state,
        phase: "holding",
        chosen: [],
        requesting: false,
        notice: "",
        heldSeats: granted.seats,
        holdId: granted.holdId,
        secondsLeft: HOLD_SECONDS,
        reference: "",
      }),
      waitingForHold,
    ),
    holdTaken: Store.action(
      Refused,
      (state: State, refused): State => ({
        ...state,
        requesting: false,
        chosen: state.chosen.filter((seat) => !refused.taken.includes(seat)),
        unavailable: [...state.unavailable, ...refused.taken],
        notice: `Sorry, these seats were just taken: ${listed(refused.taken)}`,
      }),
      waitingForHold,
    ),
    ticked: Store.action(
      Schema.Void,
      (state: State): State =>
        state.phase === "holding"
          ? { ...state, secondsLeft: Math.max(0, state.secondsLeft - 1) }
          : state,
    ),
    expired: Store.action(
      Schema.Void,
      (state: State): State =>
        state.phase === "holding"
          ? { ...state, phase: "expired", heldSeats: [], secondsLeft: 0 }
          : state,
    ),
    paid: Store.action(
      Card,
      (state: State): State => ({ ...state, phase: "paying" }),
      isHolding,
    ),
    paymentAccepted: Store.action(
      Schema.String,
      (state: State, reference: string): State => ({
        ...state,
        phase: "booked",
        reference,
        unavailable: [...state.unavailable, ...state.heldSeats],
      }),
      isPaying,
    ),
    released: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        phase: "choosing",
        chosen: [],
        heldSeats: [],
        notice: "",
        secondsLeft: 0,
      }),
      isHolding,
    ),
    choosingAgain: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        phase: "choosing",
        chosen: [],
        heldSeats: [],
        notice: "",
        reference: "",
        secondsLeft: 0,
      }),
      canStartAgain,
    ),
  },
  selectors: {
    phase: Store.selector(Phase, (state: State) => state.phase),
    chosen: Store.selector(Schema.Array(Schema.String), (state: State) => state.chosen),
    unavailable: Store.selector(Schema.Array(Schema.String), (state: State) => state.unavailable),
    requesting: Store.selector(Schema.Boolean, (state: State) => state.requesting),
    holdable: Store.selector(
      Schema.Boolean,
      (state: State) => state.chosen.length > 0 && !state.requesting,
    ),
    selection: Store.selector(Schema.String, (state: State) => selectionText(state.chosen)),
    notice: Store.selector(Schema.String, (state: State) => state.notice),
    heldText: Store.selector(
      Schema.String,
      (state: State) => `Seats: ${listed(state.heldSeats)}`,
    ),
    totalText: Store.selector(
      Schema.String,
      (state: State) => `Total: €${(state.heldSeats.length * PRICE).toFixed(2)}`,
    ),
    timeLeft: Store.selector(Schema.String, (state: State) => clock(state.secondsLeft)),
    processing: Store.selector(Schema.String, (state: State) =>
      state.phase === "paying" ? "Processing payment…" : "",
    ),
    referenceText: Store.selector(
      Schema.String,
      (state: State) => `Booking reference: ${state.reference}`,
    ),
  },
}) {}

const requestHold = Store.after(
  BookingStore.actions.holdRequested,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* Server
    const answer = yield* server.holdSeats(state.chosen)

    if (answer.ok)
      return yield* send(BookingStore.actions.holdGranted, {
        holdId: answer.holdId,
        seats: state.chosen,
      })
    return yield* send(BookingStore.actions.holdTaken, { taken: answer.taken })
  }),
)

const showPay = Store.after(
  BookingStore.actions.holdGranted,
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    yield* router.go(payRoute, {})
  }),
)

const countdown = Store.afterLatest(
  BookingStore.actions.holdGranted,
  Effect.fnUntraced(function* (_payload, _state: State, send) {
    const tick = Effect.andThen(
      Effect.sleep("1 second"),
      send(BookingStore.actions.ticked, undefined),
    )

    yield* Effect.forEach(Array.from({ length: HOLD_SECONDS }), () => tick)
    yield* send(BookingStore.actions.expired, undefined)
  }),
)

const payment = Store.after(
  BookingStore.actions.paid,
  Effect.fnUntraced(function* (card, state: State, send) {
    const server = yield* Server
    const booked = yield* server.pay(state.holdId, card.nameOnCard, card.cardNumber)

    yield* send(BookingStore.actions.paymentAccepted, booked.reference)
  }),
)

const releaseSeats = Store.after(
  BookingStore.actions.released,
  Effect.fnUntraced(function* (_payload, state: State) {
    const router = yield* Router.Router
    const server = yield* Server

    yield* router.go(home, {})
    yield* server.releaseHold(state.holdId)
  }),
)

const startAgain = Store.after(
  BookingStore.actions.choosingAgain,
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    yield* router.go(home, {})
  }),
)

export const reactions = [requestHold, showPay, countdown, payment, releaseSeats, startAgain]
