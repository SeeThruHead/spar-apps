import "./styles.css"
import { Effect, Layer } from "effect"
import { Router, View } from "spar"
import { SalesPage } from "./SalesPage.ts"
import { SalesQuery } from "./SalesQuery.ts"
import { salesRoute } from "./routes.ts"
import { SalesLive } from "./server/Sales.ts"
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
  Layer.provide(SalesLive),
  Layer.provideMerge(Router.Router.layerBrowser),
)
