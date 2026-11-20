import { Context, Effect, Layer } from "effect"
import type { Category } from "../categories.ts"

type Answer = {
  readonly names: ReadonlyArray<string>
  readonly delay: "200 millis" | "900 millis"
}

const answers: Record<Category, Answer> = {
  bags: {
    names: ["Canvas Tote", "Leather Backpack", "Travel Duffel"],
    delay: "200 millis",
  },
  hats: {
    names: ["Wool Beanie", "Straw Sun Hat"],
    delay: "200 millis",
  },
  shoes: {
    names: ["Trail Runner", "Leather Boot", "Canvas Sneaker", "Suede Loafer"],
    delay: "900 millis",
  },
}

export class Server extends Context.Service<
  Server,
  {
    readonly getProducts: (category: Category) => Effect.Effect<ReadonlyArray<string>>
  }
>()("products/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      getProducts: (category) =>
        Effect.as(Effect.sleep(answers[category].delay), answers[category].names),
    }),
  )
}
