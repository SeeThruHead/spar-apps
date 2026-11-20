import { Effect } from "effect"
import { Router, View } from "spar"
import { home, pageRoute, spaceRoute } from "./routes.ts"
import { SpaceOnly, SpacePage } from "./Screens.ts"
import { HomeView, MissingView, RootView } from "./Views.tsx"

const Home = View.connect(() => Effect.succeed({}))(HomeView)

const Missing = View.connect(() => Effect.succeed({}))(MissingView)

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    return {
      engineering: router.link(spaceRoute, { space: "eng" }),
      design: router.link(spaceRoute, { space: "design" }),
      page: yield* Router.outlet({
        routes: [
          Router.on(home, Home),
          Router.live(spaceRoute, SpaceOnly),
          Router.live(pageRoute, SpacePage),
        ],
        otherwise: Missing,
      }),
    }
  }),
)(RootView)
