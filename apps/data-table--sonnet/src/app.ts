import "./styles.css"
import { Effect, Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Router, View } from "spar"
import { OrdersPage } from "./OrdersPage.ts"
import { OrdersQuery } from "./OrdersQuery.ts"
import { MissingView, ShellView } from "./ShellView.tsx"
import { ordersRoute } from "./routes.ts"
import { Server } from "./server/Server.ts"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.live(ordersRoute, OrdersPage)],
        otherwise: MissingView,
      }),
    }
  }),
)(ShellView)

export const layer = OrdersQuery.live.pipe(
  Layer.provideMerge(Layer.mergeAll(Server.layer, Router.Router.layerBrowser)),
  Layer.provide(SecureRandom.layerWebCrypto),
)
