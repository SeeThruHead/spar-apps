import { Effect } from "effect"
import { App } from "spar"
import { Root, layerClient } from "../app.ts"

const program = Effect.gen(function* () {
  const target = yield* Effect.fromNullishOr(document.getElementById("root"))

  return yield* App.hydrate(Root, {
    target,
    layer: layerClient,
    shown: Effect.sync(() => target.setAttribute("data-hydrated", "")),
  })
})

Effect.runFork(program)
