import "@spar/ui/styles.css"
import "./styles.css"
import { Effect, Layer } from "effect"
import { Router, View } from "spar"
import { FsStore } from "./FsStore.ts"
import { folder0, folder0Bare, folder1, folder2, folder3, folder4, rootRoute } from "./nav.ts"
import { HomeRedirect, MissingPage, Page0, Page1, Page2, Page3, Page4 } from "./Pages.ts"
import { RootView } from "./PagesView.tsx"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [
          Router.on(rootRoute, HomeRedirect),
          Router.on(folder0, Page0),
          Router.on(folder0Bare, Page0),
          Router.on(folder1, Page1),
          Router.on(folder2, Page2),
          Router.on(folder3, Page3),
          Router.on(folder4, Page4),
        ],
        otherwise: MissingPage,
      }),
    }
  }),
)(RootView)

export const layer = Layer.merge(FsStore.layer(), Router.Router.layerBrowser)
