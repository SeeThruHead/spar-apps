import { Effect } from "effect"
import { Handle } from "spar"

export const focusLater = (handle: Parameters<typeof Handle.focus>[0]) =>
  Effect.andThen(Effect.sleep("30 millis"), Handle.focus(handle))

export const withHandles = Effect.fnUntraced(function* () {
  return {
    editButton: yield* Handle.make,
    removeButton: yield* Handle.make,
    editName: yield* Handle.make,
    removeCancel: yield* Handle.make,
  }
})
