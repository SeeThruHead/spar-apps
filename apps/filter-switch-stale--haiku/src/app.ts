import "./styles.css"
import { Effect, Layer } from "effect"
import { Router, View } from "spar"
import { Products } from "./Products.ts"
import { ProductsQuery } from "./ProductsQuery.ts"
import { productsRoute } from "./routes.ts"
import { Server } from "./server/Server.ts"
import { MissingView, RootView } from "./ProductsView.tsx"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.live(productsRoute, Products)],
        otherwise: MissingView,
      }),
    }
  }),
)(RootView)

export const layer = Layer.mergeAll(ProductsQuery.live, Router.Router.layerBrowser).pipe(
  Layer.provide(Server.layer),
)
