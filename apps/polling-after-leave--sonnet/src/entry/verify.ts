import * as Bridge from "@corpus/kit/bridge"
import { Effect, Layer } from "effect"
import { App } from "spar"
import { Root, layer } from "../app.ts"

const program = Effect.gen(function* () {
  const target = yield* Effect.fromNullishOr(document.getElementById("root"))

  return yield* App.mount(Root, {
    target,
    layer: Layer.merge(Layer.provide(layer, Bridge.observed), Bridge.layer),
  })
})

Effect.runFork(program)
