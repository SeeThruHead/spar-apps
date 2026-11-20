import { Effect, Option, Schema, Stream, pipe } from "effect"
import { Query, Reactive, Router, View } from "spar"
import { BasketStore } from "./BasketStore.ts"
import { Browser } from "./browser.ts"
import {
  LoadingProductView,
  MissingProductView,
  OtherProductView,
  ProductDetailView,
  ProductPageView,
} from "./ProductPageView.tsx"
import { ProductQuery, ProductsQuery, SupplierQuery } from "./queries.ts"
import { home, productRoute } from "./routes.ts"
import type { Product, ProductSummary, Supplier } from "./server/Shop.ts"

type Phase = "loading" | "missing" | "found"

const phaseOf = ([status, found]: readonly [Query.Status, Product | null]): Phase => {
  if (status !== "loaded") return "loading"
  if (found === null) return "missing"
  return "found"
}

const titleOf = ([status, found]: readonly [Query.Status, Product | null]): string => {
  if (status !== "loaded") return "Shop"
  if (found === null) return "Not found | Shop"
  return `${found.name} | Shop`
}

const supplierNameOf = ([status, found]: readonly [Query.Status, Supplier | null]): string => {
  if (status !== "loaded" || found === null) return "Loading supplier..."
  return found.name
}

const supplierCityOf = ([status, found]: readonly [Query.Status, Supplier | null]): string => {
  if (status !== "loaded" || found === null) return ""
  return `Based in ${found.city}`
}

export const ProductPage = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const basket = yield* BasketStore
    const browser = yield* Browser
    const router = yield* Router.Router
    const product = yield* ProductQuery.ask(id)
    const supplier = yield* SupplierQuery.ask(
      Reactive.map(product.value, (found) => Option.fromNullishOr(found?.supplierId)),
    )
    const all = yield* ProductsQuery.ask()
    const productState = yield* Reactive.zip(product.status, product.value)
    const supplierState = yield* Reactive.zip(supplier.status, supplier.value)
    const phase = Reactive.map(productState, phaseOf)

    yield* Effect.forkScoped(
      Stream.runForEach(Reactive.map(productState, titleOf).changes, browser.title),
    )

    const others = yield* pipe(
      Reactive.map(all.value, (list) => (list ?? []).filter((item) => item.id !== id)),
      Reactive.mapBy(
        (item: ProductSummary) => item.id,
        OtherProductView,
        (item, key) => ({
          name: Reactive.map(item, (now) => now.name),
          link: router.link(productRoute, { id: key }),
        }),
      ),
    )

    return {
      back: router.link(home, {}),
      loading: yield* pipe(
        Reactive.map(phase, (now) => now === "loading"),
        Reactive.when(LoadingProductView, {}),
      ),
      missing: yield* pipe(
        Reactive.map(phase, (now) => now === "missing"),
        Reactive.when(MissingProductView, {}),
      ),
      found: yield* pipe(
        Reactive.map(phase, (now) => now === "found"),
        Reactive.when(ProductDetailView, {
          name: Reactive.map(product.value, (found) => found?.name ?? ""),
          price: Reactive.map(product.value, (found) => found?.price ?? ""),
          description: Reactive.map(product.value, (found) => found?.description ?? ""),
          disabled: Reactive.succeed(!browser.inBrowser),
          supplierName: Reactive.map(supplierState, supplierNameOf),
          supplierCity: Reactive.map(supplierState, supplierCityOf),
          onAdd: basket.commands.added(),
          others,
        }),
      ),
    }
  }),
)(ProductPageView)
