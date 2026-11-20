import "./styles.css"
import { Effect, Layer } from "effect"
import { Router, View } from "spar"
import { ProductListPage } from "./ProductList.ts"
import { ProductPage } from "./ProductPage.ts"
import { ProductQuery, ReviewsQuery, StockQuery } from "./queries.ts"
import { MissingView, RootView } from "./RootView.tsx"
import { Server } from "./server/Server.ts"
import { home, productRoute } from "./routes.ts"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.on(home, ProductListPage), Router.on(productRoute, ProductPage)],
        otherwise: MissingView,
      }),
    }
  }),
)(RootView)

export const layer = Layer.mergeAll(
  ProductQuery.live,
  StockQuery.live,
  ReviewsQuery.live,
  Router.Router.layerBrowser,
).pipe(Layer.provideMerge(Server.layer))
