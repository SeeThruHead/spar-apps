import { Context, Effect, Layer } from "effect"
import type { Category } from "../domain.ts"

type Entry = { readonly items: ReadonlyArray<string>; readonly delay: number }

const catalog: Record<Category, Entry> = {
  bags: { items: ["Canvas Tote", "Leather Backpack", "Travel Duffel"], delay: 200 },
  hats: { items: ["Wool Beanie", "Straw Sun Hat"], delay: 200 },
  shoes: {
    items: ["Trail Runner", "Leather Boot", "Canvas Sneaker", "Suede Loafer"],
    delay: 900,
  },
}

export class Server extends Context.Service<
  Server,
  {
    readonly getProducts: (category: Category) => Effect.Effect<ReadonlyArray<string>>
  }
>()("shop/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      getProducts: (category) =>
        Effect.as(Effect.sleep(catalog[category].delay), catalog[category].items),
    }),
  )
}
