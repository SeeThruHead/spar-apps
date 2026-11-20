import { Context, Effect, Layer, Ref } from "effect"

export type HoldAnswer =
  | { readonly ok: true; readonly holdId: string }
  | { readonly ok: false; readonly taken: ReadonlyArray<string> }

export type Payment = { readonly ok: true; readonly reference: string }

export type Released = { readonly ok: true }

type Hold = { readonly holdId: string; readonly seats: ReadonlyArray<string> }

const initiallyTaken: ReadonlyArray<string> = [
  "A1",
  "A2",
  "C5",
  "C6",
  "C7",
  "E10",
  "F1",
  "H12",
  "D7",
  "D8",
]

const listedTaken: ReadonlyArray<string> = ["A1", "A2", "C5", "C6", "C7", "E10", "F1", "H12"]

const granted = (holdId: string): HoldAnswer => ({ ok: true, holdId })

const refused = (taken: ReadonlyArray<string>): HoldAnswer => ({ ok: false, taken })

const paid = (reference: string): Payment => ({ ok: true, reference })

const released: Released = { ok: true }

export class Server extends Context.Service<
  Server,
  {
    readonly loadSeats: Effect.Effect<ReadonlyArray<string>>
    readonly holdSeats: (seats: ReadonlyArray<string>) => Effect.Effect<HoldAnswer>
    readonly releaseHold: (holdId: string) => Effect.Effect<Released>
    readonly pay: (
      holdId: string,
      nameOnCard: string,
      cardNumber: string,
    ) => Effect.Effect<Payment>
  }
>()("seats/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const taken = yield* Ref.make<ReadonlyArray<string>>(initiallyTaken)
      const holds = yield* Ref.make<ReadonlyArray<Hold>>([])
      const holdCount = yield* Ref.make(0)
      const bookingCount = yield* Ref.make(0)

      const holdSeats = (seats: ReadonlyArray<string>): Effect.Effect<HoldAnswer> =>
        Effect.gen(function* () {
          yield* Effect.sleep("500 millis")
          const current = yield* Ref.get(taken)
          const clash = seats.filter((seat) => current.includes(seat))

          if (clash.length > 0) return refused(clash)

          const number = yield* Ref.updateAndGet(holdCount, (count) => count + 1)
          const holdId = `H-${number}`

          yield* Ref.update(holds, (all) => [...all, { holdId, seats }])

          return granted(holdId)
        })

      const releaseHold = (holdId: string): Effect.Effect<Released> =>
        Effect.gen(function* () {
          yield* Effect.sleep("200 millis")
          yield* Ref.update(holds, (all) => all.filter((hold) => hold.holdId !== holdId))

          return released
        })

      const pay = (
        holdId: string,
        _nameOnCard: string,
        _cardNumber: string,
      ): Effect.Effect<Payment> =>
        Effect.gen(function* () {
          yield* Effect.sleep("800 millis")
          const all = yield* Ref.get(holds)
          const seats = all.find((hold) => hold.holdId === holdId)?.seats ?? []

          yield* Ref.update(taken, (current) => [...current, ...seats])

          const number = yield* Ref.updateAndGet(bookingCount, (count) => count + 1)

          return paid(`BK-${1000 + number}`)
        })

      return Server.of({
        loadSeats: Effect.as(Effect.sleep("300 millis"), listedTaken),
        holdSeats,
        releaseHold,
        pay,
      })
    }),
  )
}
