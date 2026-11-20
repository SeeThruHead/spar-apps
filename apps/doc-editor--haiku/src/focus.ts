import { Effect } from "effect"

export const focusById = (id: string): Effect.Effect<void> =>
  Effect.sync(() => {
    document.getElementById(id)?.focus()
  })
