import { Context, Effect, Layer } from "effect"
import type { Category } from "../categories.ts"

const delays: Record<Category, "200 millis" | "900 millis"> = {
  bags: "200 millis",
  hats: "200 millis",
  shoes: "900 millis",
}

const answers: Record<Category, ReadonlyArray<string>> = {
  bags: ["Canvas Tote", "Leather Backpack", "Travel Duffel"],
  hats: ["Wool Beanie", "Straw Sun Hat"],
  shoes: ["Trail Runner", "Leather Boot", "Canvas Sneaker", "Suede Loafer"],
}

export class ShopServer extends Context.Service<
  ShopServer,
  {
    readonly getProducts: (category: Category) => Effect.Effect<ReadonlyArray<string>>
  }
>()("shop/ShopServer") {}

export const shopLayer = Layer.succeed(
  ShopServer,
  ShopServer.of({
    getProducts: (category) => Effect.as(Effect.sleep(delays[category]), answers[category]),
  }),
)
