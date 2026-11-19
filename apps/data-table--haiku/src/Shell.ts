import { Effect } from "effect"
import { Router, View } from "spar"
import { MissingView, ShellView } from "./OrdersView.tsx"
import { OrdersPage } from "./OrdersPage.ts"
import { ordersRoute } from "./routes.ts"

export const Shell = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.live(ordersRoute, OrdersPage)],
        otherwise: MissingView,
      }),
    }
  }),
)(ShellView)
