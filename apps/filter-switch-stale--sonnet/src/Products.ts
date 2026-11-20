import { Effect, Schema, pipe } from "effect"
import { Props, Query, Reactive, Router, View } from "spar"
import { Category, categoryOf } from "./domain.ts"
import { Search, home } from "./routes.ts"
import { Server } from "./server/Server.ts"
import {
  LoadingView,
  MissingView,
  PageView,
  ProductListView,
  ProductRowView,
  RootView,
} from "./ProductsView.tsx"

export class ProductsQuery extends Query.Tag<ProductsQuery>()("shop/Products", {
  input: Category,
  success: Schema.Array(Schema.String),
  failure: Schema.Never,
  load: (category: Category) =>
    Effect.flatMap(Effect.service(Server), (server) => server.getProducts(category)),
}) {}

const Loading = View.connect(() => Effect.succeed({}))(LoadingView)

const ProductList = View.taking(
  { products: Props.Reactive(Schema.Array(Schema.String)) },
  Effect.fnUntraced(function* ({ products }) {
    return {
      rows: yield* pipe(
        products,
        Reactive.mapBy(
          (name: string) => name,
          ProductRowView,
          (name) => ({ text: name }),
        ),
      ),
    }
  }),
)(ProductListView)

const flag = (selected: boolean): "true" | "false" => (selected ? "true" : "false")

const Page = View.taking(
  { params: Props.Reactive(Search) },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const category = Reactive.map(params, (now) => categoryOf(now.category))
    const products = yield* ProductsQuery.ask(category)
    const answer = yield* Reactive.zip(products.value, products.loading)
    const waiting = Reactive.map(answer, ([value, loading]) => value === null || loading)
    const ready = Reactive.map(waiting, (now) => !now)

    return {
      bags: router.link(home, { category: "bags" }),
      hats: router.link(home, { category: "hats" }),
      shoes: router.link(home, { category: "shoes" }),
      bagsSelected: Reactive.map(category, (now) => flag(now === "bags")),
      hatsSelected: Reactive.map(category, (now) => flag(now === "hats")),
      shoesSelected: Reactive.map(category, (now) => flag(now === "shoes")),
      loading: yield* pipe(waiting, Reactive.when(Loading, {})),
      list: yield* pipe(
        ready,
        Reactive.when(ProductList, {
          products: Reactive.map(products.value, (value) => value ?? []),
        }),
      ),
    }
  }),
)(PageView)

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.live(home, Page)],
        otherwise: MissingView,
      }),
    }
  }),
)(RootView)
