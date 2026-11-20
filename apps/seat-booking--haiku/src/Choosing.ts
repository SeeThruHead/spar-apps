import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { BookingStore } from "./BookingStore.ts"
import { ALL_SEATS, ROWS, seatsIn } from "./hall.ts"
import { SeatsQuery } from "./SeatsQuery.ts"
import {
  ChoosingView,
  NoticeView,
  SeatGridView,
  SeatRowView,
  SeatView,
} from "./ChoosingView.tsx"

const SeatRow = View.taking(
  {
    letter: Schema.String,
    blocked: Props.Reactive(Schema.Array(Schema.String)),
    chosen: Props.Reactive(Schema.Array(Schema.String)),
  },
  Effect.fnUntraced(function* ({ letter, blocked, chosen }) {
    const store = yield* BookingStore

    const cells = yield* pipe(
      Reactive.succeed(seatsIn(letter)),
      Reactive.mapBy(
        (seat: string) => seat,
        SeatView,
        (_item, seat) => ({
          seat,
          pressed: Reactive.map(chosen, (picked) => String(picked.includes(seat))),
          disabled: Reactive.map(blocked, (all) => all.includes(seat)),
          onPress: store.commands.seatPressed(seat),
        }),
      ),
    )

    return { letter, cells }
  }),
)(SeatRowView)

export const ChoosingPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* BookingStore
    const seats = yield* SeatsQuery.ask()

    const loaded = Reactive.map(seats.value, (value) => value ?? [])
    const known = yield* Reactive.zip(loaded, store.select.unavailable)
    const pending = yield* Reactive.zip(known, store.select.requesting)
    const blocked = Reactive.map(pending, ([[seen, extra], busy]) =>
      busy ? ALL_SEATS : [...seen, ...extra],
    )

    const rows = yield* pipe(
      Reactive.succeed(ROWS),
      Reactive.mapBy((letter: string) => letter, SeatRow, (_item, letter) => ({
        letter,
        blocked,
        chosen: store.select.chosen,
      })),
    )

    return {
      loading: Reactive.map(seats.value, (value) => (value === null ? "Loading seats…" : "")),
      seatMap: yield* pipe(
        Reactive.map(seats.value, (value) => value !== null),
        Reactive.when(SeatGridView, { rows }),
      ),
      selection: store.select.selection,
      notice: yield* pipe(
        Reactive.map(store.select.notice, (text) => text !== ""),
        Reactive.when(NoticeView, { text: store.select.notice }),
      ),
      holdDisabled: Reactive.map(store.select.holdable, (ok) => !ok),
      onHold: store.commands.holdRequested(),
    }
  }),
)(ChoosingView)
