import { Effect } from "effect"

export const freshId: Effect.Effect<string> = Effect.sync(() => crypto.randomUUID())

export const afterPaint = <A, E, R>(effect: Effect.Effect<A, E, R>): Effect.Effect<A, E, R> =>
  Effect.andThen(Effect.sleep("30 millis"), effect)
