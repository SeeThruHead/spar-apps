import "./styles.css"
import { Effect, Layer } from "effect"
import { Router, View } from "spar"
import { salesRoute } from "./routes.ts"
import { SalesPage } from "./Sales.ts"
import { SalesQuery } from "./SalesQuery.ts"
import { SalesServer } from "./server/SalesServer.ts"
import { MissingView, RootView } from "./SalesView.tsx"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.live(salesRoute, SalesPage)],
        otherwise: MissingView,
      }),
    }
  }),
)(RootView)

export const layer = SalesQuery.live.pipe(
  Layer.provideMerge(Layer.mergeAll(SalesServer.layer, Router.Router.layerBrowser)),
)
