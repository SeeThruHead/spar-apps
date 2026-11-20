import { Effect, pipe } from "effect"
import { Reactive, Router, View } from "spar"
import { Browser } from "./browser.ts"
import { ListPageView, ProductItemView, ProductListView } from "./ListPageView.tsx"
import { ProductsQuery } from "./queries.ts"
import { productRoute } from "./routes.ts"
import type { ProductSummary } from "./server/Shop.ts"

export const ListPage = View.connect(
  Effect.fnUntraced(function* () {
    const browser = yield* Browser
    const router = yield* Router.Router
    const products = yield* ProductsQuery.ask()

    yield* browser.title("Shop")

    const items = yield* pipe(
      Reactive.map(products.value, (all) => all ?? []),
      Reactive.mapBy(
        (item: ProductSummary) => item.id,
        ProductItemView,
        (item, key) => ({
          name: Reactive.map(item, (now) => now.name),
          price: Reactive.map(item, (now) => now.price),
          link: router.link(productRoute, { id: key }),
        }),
      ),
    )

    const list = yield* pipe(
      Reactive.map(products.status, (now) => now === "loaded"),
      Reactive.when(ProductListView, { items }),
    )

    return {
      heading: Reactive.map(products.status, (now) =>
        now === "loaded" ? "Products" : "Loading products...",
      ),
      list,
    }
  }),
)(ListPageView)
