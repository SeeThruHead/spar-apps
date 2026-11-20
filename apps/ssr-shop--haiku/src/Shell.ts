import { Effect } from "effect"
import { Router, View } from "spar"
import { BasketStore } from "./BasketStore.ts"
import { ListPage } from "./ListPage.ts"
import { ProductPage } from "./ProductPage.ts"
import { home, productRoute } from "./routes.ts"
import { MissingPageView, ShellView } from "./ShellView.tsx"

export const Shell = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router
    const basket = yield* BasketStore

    return {
      home: router.link(home, {}),
      count: basket.select.count,
      page: yield* Router.outlet({
        routes: [Router.on(home, ListPage), Router.on(productRoute, ProductPage)],
        otherwise: MissingPageView,
      }),
    }
  }),
)(ShellView)
