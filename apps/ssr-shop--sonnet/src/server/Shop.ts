import { Context, Effect, Layer } from "effect"
import type { ProductDetail, ProductSummary, Supplier } from "../api.ts"

const suppliers: ReadonlyArray<Supplier> = [
  { id: "s1", name: "Northwind Metals", city: "Sheffield" },
  { id: "s2", name: "Lakeside Ceramics", city: "Stoke" },
]

const products: ReadonlyArray<ProductDetail> = [
  {
    id: "1",
    name: "Steel Kettle",
    price: "€39.00",
    description: "A 1.7 litre stovetop kettle.",
    supplierId: "s1",
  },
  {
    id: "2",
    name: "Cast Iron Pan",
    price: "€54.00",
    description: "A 26 cm pan that lasts a lifetime.",
    supplierId: "s1",
  },
  {
    id: "3",
    name: "Stoneware Mug",
    price: "€12.50",
    description: "Holds 350 ml and keeps tea warm.",
    supplierId: "s2",
  },
  {
    id: "4",
    name: "Serving Bowl",
    price: "€24.00",
    description: "Hand-glazed, 22 cm across.",
    supplierId: "s2",
  },
]

const summaries: ReadonlyArray<ProductSummary> = products.map(({ id, name, price }) => ({
  id,
  name,
  price,
}))

export class Shop extends Context.Service<
  Shop,
  {
    readonly listProducts: Effect.Effect<ReadonlyArray<ProductSummary>>
    readonly getProduct: (id: string) => Effect.Effect<ProductDetail | null>
    readonly getSupplier: (id: string) => Effect.Effect<Supplier>
  }
>()("shop/Shop") {
  static readonly layer = Layer.effect(
    Shop,
    Effect.succeed(
      Shop.of({
        listProducts: Effect.as(Effect.sleep("300 millis"), summaries),
        getProduct: (id) =>
          Effect.as(
            Effect.sleep("300 millis"),
            products.find((product) => product.id === id) ?? null,
          ),
        getSupplier: (id) =>
          Effect.flatMap(Effect.sleep("300 millis"), () =>
            Effect.orDie(
              Effect.fromNullishOr(suppliers.find((supplier) => supplier.id === id)),
            ),
          ),
      }),
    ),
  )
}
