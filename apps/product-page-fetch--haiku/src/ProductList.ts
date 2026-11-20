import { Effect, pipe } from "effect"
import { Reactive, Router, View } from "spar"
import { ProductLinkView, ProductListView } from "./ProductListView.tsx"
import { productRoute } from "./routes.ts"

type Listed = { readonly id: string; readonly name: string }

const listed: ReadonlyArray<Listed> = [
  { id: "desk-lamp", name: "Desk lamp" },
  { id: "kettle", name: "Kettle" },
]

export const ProductListPage = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    return {
      rows: yield* pipe(
        Reactive.succeed(listed),
        Reactive.mapBy(
          (product: Listed) => product.id,
          ProductLinkView,
          (product, id) => ({
            name: Reactive.map(product, (now) => now.name),
            link: router.link(productRoute, { id }),
          }),
        ),
      ),
    }
  }),
)(ProductListView)
