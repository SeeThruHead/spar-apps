import { Context, Effect, Layer } from "effect"

export type Category = "bags" | "hats" | "shoes"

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
        category === "bags"
          ? Effect.as(Effect.sleep("200 millis"), [
              "Canvas Tote",
              "Leather Backpack",
              "Travel Duffel",
            ])
          : category === "hats"
            ? Effect.as(Effect.sleep("200 millis"), ["Wool Beanie", "Straw Sun Hat"])
            : Effect.as(Effect.sleep("900 millis"), [
                "Trail Runner",
                "Leather Boot",
                "Canvas Sneaker",
                "Suede Loafer",
              ]),
    }),
  )
}
