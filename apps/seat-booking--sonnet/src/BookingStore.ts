import { Array as Arr, Effect, Schema } from "effect"
import { Store } from "spar"
import { holdSeconds, inOrder, maxSeats, seatPrice } from "./seats.ts"
import { Server } from "./server/Server.ts"

export const Phase = Schema.Literals(["choosing", "holding", "paying", "booked", "expired"])

export type Phase = typeof Phase.Type

export const Board = Schema.Struct({
  taken: Schema.Array(Schema.String),
  chosen: Schema.Array(Schema.String),
  busy: Schema.Boolean,
})

export type Board = typeof Board.Type

const State = Schema.Struct({
  phase: Phase,
  extraTaken: Schema.Array(Schema.String),
  chosen: Schema.Array(Schema.String),
  notice: Schema.String,
  requesting: Schema.Boolean,
  holdId: Schema.String,
  held: Schema.Array(Schema.String),
  remaining: Schema.Int,
  reference: Schema.String,
})

type State = typeof State.Type

const initialState: State = {
  phase: "choosing",
  extraTaken: [],
  chosen: [],
  notice: "",
  requesting: false,
  holdId: "",
  held: [],
  remaining: 0,
  reference: "",
}

const limitMessage = "You can choose up to 6 seats"

const pressed = (state: State, seat: string): State => {
  if (state.chosen.includes(seat)) {
    return { ...state, chosen: state.chosen.filter((other) => other !== seat), notice: "" }
  }
  if (state.chosen.length >= maxSeats) return { ...state, notice: limitMessage }

  return { ...state, chosen: inOrder([...state.chosen, seat]), notice: "" }
}

const pressRefusal = (state: State, seat: string): string | null => {
  if (state.phase !== "choosing") return "Seats can only be chosen while choosing"
  if (state.requesting) return "A hold is being requested"
  if (state.extraTaken.includes(seat)) return "That seat is taken"

  return null
}

const holdRefusal = (state: State): string | null => {
  if (state.phase !== "choosing") return "Seats can only be held while choosing"
  if (state.requesting) return "A hold is already being requested"
  if (state.chosen.length === 0) return "No seats are chosen"

  return null
}

const only =
  (phases: ReadonlyArray<Phase>, reason: string) =>
  (state: State): string | null =>
    phases.includes(state.phase) ? null : reason

const selectionText = (state: State): string => {
  if (state.chosen.length === 0) return "No seats chosen"

  return `${state.chosen.length} ${state.chosen.length === 1 ? "seat" : "seats"}: ${state.chosen.join(", ")}`
}

const clock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`

export class BookingStore extends Store.Tag<BookingStore>()("seats/BookingStore", {
  state: State,
  initialState,
  actions: {
    seatPressed: Store.action(
      Schema.String,
      (state: State, seat: string): State => pressed(state, seat),
      pressRefusal,
    ),
    holdRequested: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, requesting: true, notice: "" }),
      holdRefusal,
    ),
    holdSucceeded: Store.action(
      Schema.Struct({ holdId: Schema.String }),
      (state: State, { holdId }): State => ({
        ...state,
        phase: "holding",
        requesting: false,
        holdId,
        held: state.chosen,
        chosen: [],
        notice: "",
        remaining: holdSeconds,
      }),
      (state) => (state.requesting ? null : "No hold was requested"),
    ),
    holdFailed: Store.action(
      Schema.Struct({ taken: Schema.Array(Schema.String) }),
      (state: State, { taken }): State => ({
        ...state,
        requesting: false,
        extraTaken: inOrder([...state.extraTaken, ...taken]),
        chosen: state.chosen.filter((seat) => !taken.includes(seat)),
        notice: `Sorry, these seats were just taken: ${inOrder(taken).join(", ")}`,
      }),
      (state) => (state.requesting ? null : "No hold was requested"),
    ),
    ticked: Store.action(
      Schema.String,
      (state: State): State => ({
        ...state,
        remaining: state.remaining - 1,
        phase: state.remaining <= 1 ? "expired" : "holding",
      }),
      (state: State, holdId: string) =>
        state.phase === "holding" && state.holdId === holdId ? null : "That hold is not counting down",
    ),
    payRequested: Store.action(
      Schema.Struct({ name: Schema.String, card: Schema.String }),
      (state: State): State => ({ ...state, phase: "paying" }),
      only(["holding"], "Only a hold can be paid for"),
    ),
    paid: Store.action(
      Schema.Struct({ reference: Schema.String }),
      (state: State, payload: { readonly reference: string }): State => ({
        ...state,
        phase: "booked",
        reference: payload.reference,
        extraTaken: inOrder([...state.extraTaken, ...state.held]),
      }),
      (state: State) => (state.phase === "paying" ? null : "No payment is in progress"),
    ),
    released: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, phase: "choosing", chosen: [], notice: "" }),
      only(["holding"], "Only a hold can be released"),
    ),
    restarted: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, phase: "choosing", chosen: [], notice: "" }),
      only(["booked", "expired"], "Nothing is finished yet"),
    ),
  },
  selectors: {
    board: Store.selector(
      Board,
      (state: State): Board => ({
        taken: state.extraTaken,
        chosen: state.chosen,
        busy: state.requesting,
      }),
    ),
    selection: Store.selector(Schema.String, selectionText),
    notice: Store.selector(Schema.String, (state: State) => state.notice),
    canHold: Store.selector(
      Schema.Boolean,
      (state: State) => state.chosen.length > 0 && !state.requesting,
    ),
    phase: Store.selector(Phase, (state: State) => state.phase),
    seats: Store.selector(Schema.String, (state: State) => inOrder(state.held).join(", ")),
    total: Store.selector(Schema.String, (state: State) =>
      (state.held.length * seatPrice).toFixed(2),
    ),
    timeLeft: Store.selector(Schema.String, (state: State) => clock(state.remaining)),
    reference: Store.selector(Schema.String, (state: State) => state.reference),
  },
}) {}

export const holdsSeats = Store.after(
  BookingStore.actions.holdRequested,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* Server
    const answer = yield* server.holdSeats(state.chosen)

    yield* answer.ok
      ? send(BookingStore.actions.holdSucceeded, { holdId: answer.holdId })
      : send(BookingStore.actions.holdFailed, { taken: answer.taken })
  }),
)

export const countsDown = Store.after(
  BookingStore.actions.holdSucceeded,
  ({ holdId }, _state: State, send) =>
    Effect.forEach(
      Arr.range(1, holdSeconds),
      () => Effect.andThen(Effect.sleep("1 second"), send(BookingStore.actions.ticked, holdId)),
      { discard: true },
    ),
)

export const pays = Store.after(
  BookingStore.actions.payRequested,
  Effect.fnUntraced(function* ({ name, card }, state: State, send) {
    const server = yield* Server
    const answer = yield* server.pay(state.holdId, name, card)

    yield* send(BookingStore.actions.paid, { reference: answer.reference })
  }),
)

export const releases = Store.after(
  BookingStore.actions.released,
  Effect.fnUntraced(function* (_payload, state: State) {
    const server = yield* Server

    yield* Effect.asVoid(server.releaseHold(state.holdId))
  }),
)
