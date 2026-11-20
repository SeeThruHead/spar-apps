import "./styles.css"
import { Effect, Layer } from "effect"
import { Router, View } from "spar"
import { Faq } from "./Faq.ts"
import { FaqStore } from "./FaqStore.ts"
import { faqRoute } from "./routes.ts"
import { MissingView, RootView } from "./FaqView.tsx"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.live(faqRoute, Faq)],
        otherwise: MissingView,
      }),
    }
  }),
)(RootView)

export const layer = Layer.mergeAll(FaqStore.layer(), Router.Router.layerBrowser)
