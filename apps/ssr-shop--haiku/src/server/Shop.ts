import { Context, Effect, Layer, Schema } from "effect"

export class ShopUnreachable extends Schema.TaggedError<
  ShopUnreachable,
  { readonly brand: unique symbol }
>()("ShopUnreachable", {}) {
  override get message() {
    return "The shop did not answer."
  }
}

export const ProductSummary = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  price: Schema.String,
})

export type ProductSummary = typeof ProductSummary.Type

export const Product = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  price: Schema.String,
  description: Schema.String,
  supplierId: Schema.String,
})

export type Product = typeof Product.Type

export const Supplier = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  city: Schema.String,
})

export type Supplier = typeof Supplier.Type

const products: ReadonlyArray<Product> = [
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

const suppliers: ReadonlyArray<Supplier> = [
  { id: "s1", name: "Northwind Metals", city: "Sheffield" },
  { id: "s2", name: "Lakeside Ceramics", city: "Stoke" },
]

const after = <A>(answer: A): Effect.Effect<A> => Effect.as(Effect.sleep("300 millis"), answer)

export class Shop extends Context.Service<
  Shop,
  {
    readonly listProducts: Effect.Effect<ReadonlyArray<ProductSummary>>
    readonly getProduct: (id: string) => Effect.Effect<Product | null>
    readonly getSupplier: (id: string) => Effect.Effect<Supplier | null>
  }
>()("shop/Shop") {
  static readonly layer = Layer.succeed(
    Shop,
    Shop.of({
      listProducts: after(products.map(({ id, name, price }) => ({ id, name, price }))),
      getProduct: (id) => after(products.find((product) => product.id === id) ?? null),
      getSupplier: (id) => after(suppliers.find((supplier) => supplier.id === id) ?? null),
    }),
  )
}
