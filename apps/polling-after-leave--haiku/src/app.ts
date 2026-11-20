import { Effect, Layer } from "effect"
import { Router, View } from "spar"
import { BuildsQuery } from "./BuildsQuery.ts"
import { BuildCalls } from "./BuildCalls.ts"
import { AboutScreen, BuildsScreen } from "./Frame.ts"
import { MissingView, RootView } from "./Pages.tsx"
import { aboutRoute, homeRoute } from "./routes.ts"
import { BuildServer } from "./server/BuildServer.ts"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.on(homeRoute, BuildsScreen), Router.on(aboutRoute, AboutScreen)],
        otherwise: MissingView,
      }),
    }
  }),
)(RootView)

export const layer = BuildsQuery.live.pipe(
  Layer.provideMerge(
    Layer.mergeAll(BuildCalls.layer(), BuildServer.layer, Router.Router.layerBrowser),
  ),
)
