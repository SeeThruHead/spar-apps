import { Duration, Effect } from "effect"
import { Handle } from "spar"

export const focus = (handle: Handle.Handle) => Effect.ignore(Handle.focus(handle))

export const focusSoon = (handle: Handle.Handle) =>
  Effect.delay(focus(handle), Duration.millis(30))
