import "./styles.css"
import { Effect, Layer } from "effect"
import { Router, View } from "spar"
import { Feed } from "./Feed.ts"
import { FeedStore, loadsPages } from "./FeedStore.ts"
import { PostPage, PostQuery } from "./Post.ts"
import { MissingPageView, RootView } from "./RootView.tsx"
import { home, postRoute } from "./routes.ts"
import { Server } from "./server/Server.ts"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.on(home, Feed), Router.on(postRoute, PostPage)],
        otherwise: MissingPageView,
      }),
    }
  }),
)(RootView)

export const layer = Layer.mergeAll(FeedStore.layer([loadsPages]), PostQuery.live).pipe(
  Layer.provideMerge(Layer.mergeAll(Server.layer, Router.Router.layerBrowser)),
)
