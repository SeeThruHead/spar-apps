import { Context, Effect, Layer } from "effect"

export class Browser extends Context.Service<
  Browser,
  {
    readonly inBrowser: boolean
    readonly title: (text: string) => Effect.Effect<void>
  }
>()("shop/Browser") {}

export const serverBrowser = Layer.succeed(
  Browser,
  Browser.of({ inBrowser: false, title: () => Effect.void }),
)

export const clientBrowser = Layer.succeed(
  Browser,
  Browser.of({
    inBrowser: true,
    title: (text) =>
      Effect.sync(() => {
        document.title = text
      }),
  }),
)
