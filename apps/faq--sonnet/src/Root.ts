import { Effect } from "effect"
import { Router, View } from "spar"
import { Faq } from "./Faq.ts"
import { MissingView, RootView } from "./FaqView.tsx"
import { home } from "./routes.ts"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.live(home, Faq)],
        otherwise: MissingView,
      }),
    }
  }),
)(RootView)
