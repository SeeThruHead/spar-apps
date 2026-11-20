import { Effect, Layer } from "effect"
import { Router } from "spar"
import { Dashboard } from "./Dashboard.ts"
import { InBrowser } from "./InBrowser.ts"
import { OpenCountQuery } from "./OpenCount.ts"
import { TasksLive } from "./server/Tasks.ts"

const shared = Layer.provide(OpenCountQuery.live, TasksLive)

export const Root = Dashboard

export const layerServer = (url: string) =>
  Layer.mergeAll(
    shared,
    Router.Router.layerMemory(url),
    Layer.succeed(InBrowser, InBrowser.of({ inBrowser: false })),
  )

export const layerClient = Layer.mergeAll(
  shared,
  Router.Router.layerBrowser,
  Layer.succeed(InBrowser, InBrowser.of({ inBrowser: true })),
  Layer.effectDiscard(
    Effect.sync(() => {
      document.title = "Dashboard"
    }),
  ),
)
