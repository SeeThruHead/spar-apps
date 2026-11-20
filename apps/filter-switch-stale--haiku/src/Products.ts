import { Effect, pipe, Schema } from "effect"
import { Props, Reactive, Router, View } from "spar"
import { Category } from "./categories.ts"
import { ProductsQuery } from "./ProductsQuery.ts"
import { productsParams, productsRoute } from "./routes.ts"
import {
  LoadingView,
  ProductItemView,
  ProductListView,
  ProductsView,
} from "./ProductsView.tsx"

const categoryOf = (wanted: string | undefined): Category => {
  if (wanted === "hats") return "hats"
  if (wanted === "shoes") return "shoes"

  return "bags"
}

const LoadingNotice = View.connect(() => Effect.succeed({}))(LoadingView)

const ProductList = View.taking(
  {
    names: Props.Reactive(Schema.Array(Schema.String)),
  },
  Effect.fnUntraced(function* ({ names }) {
    return {
      rows: yield* pipe(
        names,
        Reactive.mapBy(
          (name: string) => name,
          ProductItemView,
          (name) => ({ name }),
        ),
      ),
    }
  }),
)(ProductListView)

export const Products = View.taking(
  {
    params: Props.Reactive(productsParams),
  },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const category = Reactive.map(params, (now) => categoryOf(now.category))
    const products = yield* ProductsQuery.ask(category)

    const linkTo = (wanted: Category) => router.link(productsRoute, { category: wanted })
    const selected = (wanted: Category) =>
      Reactive.map(category, (now) => (now === wanted ? "true" : "false"))

    const loading = yield* pipe(
      Reactive.map(products.value, (found) => found === null),
      Reactive.when(LoadingNotice, {}),
    )

    const list = yield* pipe(
      Reactive.map(products.value, (found) => found !== null),
      Reactive.when(ProductList, {
        names: Reactive.map(products.value, (found): ReadonlyArray<string> => found ?? []),
      }),
    )

    return {
      bagsLink: linkTo("bags"),
      hatsLink: linkTo("hats"),
      shoesLink: linkTo("shoes"),
      bagsSelected: selected("bags"),
      hatsSelected: selected("hats"),
      shoesSelected: selected("shoes"),
      loading,
      list,
    }
  }),
)(ProductsView)
