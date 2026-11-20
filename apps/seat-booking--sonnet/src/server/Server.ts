import { Context, Effect, Layer, Ref, Schema } from "effect"

export class ServerUnreachable extends Schema.TaggedError<
  ServerUnreachable,
  { readonly brand: unique symbol }
>()("ServerUnreachable", {}) {
  override get message() {
    return "The server did not answer."
  }
}

export type HoldAnswer =
  | { readonly ok: true; readonly holdId: string }
  | { readonly ok: false; readonly taken: ReadonlyArray<string> }

export type ReleaseAnswer = { readonly ok: true }

export type PayAnswer = { readonly ok: true; readonly reference: string }

type Hold = { readonly holdId: string; readonly seats: ReadonlyArray<string> }

const shownTaken: ReadonlyArray<string> = ["A1", "A2", "C5", "C6", "C7", "E10", "F1", "H12"]

const lateTaken: ReadonlyArray<string> = ["D7", "D8"]

const held = (holdId: string): HoldAnswer => ({ ok: true, holdId })

const refused = (taken: ReadonlyArray<string>): HoldAnswer => ({ ok: false, taken })

const released = (): ReleaseAnswer => ({ ok: true })

const paid = (reference: string): PayAnswer => ({ ok: true, reference })

export class Server extends Context.Service<
  Server,
  {
    readonly loadSeats: () => Effect.Effect<ReadonlyArray<string>>
    readonly holdSeats: (seats: ReadonlyArray<string>) => Effect.Effect<HoldAnswer>
    readonly releaseHold: (holdId: string) => Effect.Effect<ReleaseAnswer>
    readonly pay: (
      holdId: string,
      nameOnCard: string,
      cardNumber: string,
    ) => Effect.Effect<PayAnswer>
  }
>()("seats/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const taken = yield* Ref.make<ReadonlyArray<string>>([...shownTaken, ...lateTaken])
      const holds = yield* Ref.make<ReadonlyArray<Hold>>([])
      const bookings = yield* Ref.make(0)

      const loadSeats = () => Effect.as(Effect.sleep("300 millis"), shownTaken)

      const holdSeats = (seats: ReadonlyArray<string>): Effect.Effect<HoldAnswer> =>
        Effect.gen(function* () {
          yield* Effect.sleep("500 millis")
          const current = yield* Ref.get(taken)
          const clash = seats.filter((seat) => current.includes(seat))

          if (clash.length > 0) return refused(clash)

          const all = yield* Ref.updateAndGet(holds, (before) => [
            ...before,
            { holdId: `H-${before.length + 1}`, seats },
          ])

          return held(`H-${all.length}`)
        })

      const releaseHold = (_holdId: string): Effect.Effect<ReleaseAnswer> =>
        Effect.as(Effect.sleep("200 millis"), released())

      const pay = (
        holdId: string,
        _nameOnCard: string,
        _cardNumber: string,
      ): Effect.Effect<PayAnswer> =>
        Effect.gen(function* () {
          yield* Effect.sleep("800 millis")
          const number = yield* Ref.updateAndGet(bookings, (count) => count + 1)
          const all = yield* Ref.get(holds)
          const found = all.find((hold) => hold.holdId === holdId)

          yield* Ref.update(taken, (before) => [...before, ...(found?.seats ?? [])])

          return paid(`BK-${1000 + number}`)
        })

      return Server.of({ loadSeats, holdSeats, releaseHold, pay })
    }),
  )
}
