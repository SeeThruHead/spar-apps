import { Effect } from "effect"
import { App } from "spar"
import { Root, layer } from "../app.ts"

const program = Effect.gen(function* () {
  const target = yield* Effect.fromNullishOr(document.getElementById("root"))

  return yield* App.mount(Root, { target, layer })
})

Effect.runFork(program)
