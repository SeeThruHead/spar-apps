import { Effect, Schema, pipe } from "effect"
import { Form, Props, Query, Reactive, Router, View } from "spar"
import { Board, BookingStore } from "./BookingStore.ts"
import {
  AlertView,
  BookedView,
  ChooseView,
  ExpiredView,
  HoldingView,
  LoadingNoteView,
  NotFoundView,
  PayPageView,
  RedirectView,
  RootView,
  SeatMapView,
  SeatRowView,
  SeatView,
} from "./BookingView.tsx"
import { home, payRoute } from "./routes.ts"
import { inOrder, rowLetters, seatNumbers } from "./seats.ts"
import { Server, ServerUnreachable } from "./server/Server.ts"

export class SeatsQuery extends Query.Tag<SeatsQuery>()("seats/Seats", {
  input: Schema.Void,
  success: Schema.Array(Schema.String),
  failure: ServerUnreachable,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.loadSeats()),
  staleAfter: "1 hour",
}) {}

const pressedOf = (chosen: boolean): "true" | "false" => (chosen ? "true" : "false")

const SeatCell = View.taking(
  { seat: Schema.String, number: Schema.String, board: Props.Reactive(Board) },
  Effect.fnUntraced(function* ({ seat, number, board }) {
    const store = yield* BookingStore

    return {
      label: `Seat ${seat}`,
      number,
      disabled: Reactive.map(board, (now) => now.busy || now.taken.includes(seat)),
      pressed: Reactive.map(board, (now) => pressedOf(now.chosen.includes(seat))),
      onPress: store.commands.seatPressed(seat),
    }
  }),
)(SeatView)

const SeatRow = View.taking(
  { letter: Schema.String, board: Props.Reactive(Board) },
  Effect.fnUntraced(function* ({ letter, board }) {
    return {
      letter,
      cells: yield* pipe(
        Reactive.succeed(seatNumbers),
        Reactive.mapBy(
          (number: number) => String(number),
          SeatCell,
          (_number, key) => ({ seat: `${letter}${key}`, number: key, board }),
        ),
      ),
    }
  }),
)(SeatRowView)

const SeatMap = View.taking(
  { board: Props.Reactive(Board) },
  Effect.fnUntraced(function* ({ board }) {
    return {
      rows: yield* pipe(
        Reactive.succeed(rowLetters),
        Reactive.mapBy(
          (letter: string) => letter,
          SeatRow,
          (_letter, key) => ({ letter: key, board }),
        ),
      ),
    }
  }),
)(SeatMapView)

const LoadingNote = View.connect(() => Effect.succeed({}))(LoadingNoteView)

const Alert = View.taking(
  { text: Props.Reactive(Schema.String) },
  ({ text }) => Effect.succeed({ text }),
)(AlertView)

const ToPay = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    yield* router.go(payRoute, {})

    return {}
  }),
)(RedirectView)

const ToHome = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    yield* router.go(home, {})

    return {}
  }),
)(RedirectView)

const ChoosePage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* BookingStore
    const seats = yield* SeatsQuery.ask()
    const both = yield* Reactive.zip(seats.value, store.select.board)
    const board = Reactive.map(
      both,
      ([loaded, now]): Board => ({
        taken: inOrder([...(loaded ?? []), ...now.taken]),
        chosen: now.chosen,
        busy: now.busy,
      }),
    )

    return {
      loading: yield* pipe(
        Reactive.map(seats.value, (loaded) => loaded === null),
        Reactive.when(LoadingNote, {}),
      ),
      map: yield* pipe(
        Reactive.map(seats.value, (loaded) => loaded !== null),
        Reactive.when(SeatMap, { board }),
      ),
      selection: store.select.selection,
      alert: yield* pipe(
        Reactive.map(store.select.notice, (text) => text.length > 0),
        Reactive.when(Alert, { text: store.select.notice }),
      ),
      cantHold: Reactive.map(store.select.canHold, (can) => !can),
      onHold: store.commands.holdRequested(),
      away: yield* pipe(
        Reactive.map(store.select.phase, (phase) => phase !== "choosing"),
        Reactive.when(ToPay, {}),
      ),
    }
  }),
)(ChooseView)

const Payment = Schema.Struct({
  name: Schema.String.check(
    Schema.makeFilter((name) => name.trim().length > 0 || "Name on card is required"),
  ),
  card: Schema.String.check(
    Schema.makeFilter(
      (card) => /^[0-9]{16}$/.test(card.replace(/ /g, "")) || "Card number must be 16 digits",
    ),
  ),
})

const HoldingPanel = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* BookingStore
    const form = yield* Form.make(Payment, { name: "", card: "" })

    return {
      seats: store.select.seats,
      total: store.select.total,
      timeLeft: store.select.timeLeft,
      nameField: form.field("name"),
      cardField: form.field("card"),
      processing: Reactive.map(store.select.phase, (phase) =>
        phase === "paying" ? "Processing payment…" : "",
      ),
      paying: Reactive.map(store.select.phase, (phase) => phase === "paying"),
      onSubmit: form.submit(({ name, card }) => store.commands.payRequested({ name, card })),
      onRelease: store.commands.released(),
    }
  }),
)(HoldingView)

const BookedPanel = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* BookingStore

    return {
      reference: store.select.reference,
      seats: store.select.seats,
      onAgain: store.commands.restarted(),
    }
  }),
)(BookedView)

const ExpiredPanel = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* BookingStore

    return { onAgain: store.commands.restarted() }
  }),
)(ExpiredView)

const PayPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* BookingStore

    return {
      holding: yield* pipe(
        Reactive.map(store.select.phase, (phase) => phase === "holding" || phase === "paying"),
        Reactive.when(HoldingPanel, {}),
      ),
      booked: yield* pipe(
        Reactive.map(store.select.phase, (phase) => phase === "booked"),
        Reactive.when(BookedPanel, {}),
      ),
      expired: yield* pipe(
        Reactive.map(store.select.phase, (phase) => phase === "expired"),
        Reactive.when(ExpiredPanel, {}),
      ),
      away: yield* pipe(
        Reactive.map(store.select.phase, (phase) => phase === "choosing"),
        Reactive.when(ToHome, {}),
      ),
    }
  }),
)(PayPageView)

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    yield* SeatsQuery.ask()

    return {
      page: yield* Router.outlet({
        routes: [Router.on(home, ChoosePage), Router.on(payRoute, PayPage)],
        otherwise: NotFoundView,
      }),
    }
  }),
)(RootView)
