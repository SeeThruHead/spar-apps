import "./styles.css"
import { Effect, Layer } from "effect"
import { Router, View } from "spar"
import { FeedPage } from "./Feed.ts"
import { FeedStore } from "./FeedStore.ts"
import { PostPage } from "./PostPage.ts"
import { PostQuery, PostsQuery } from "./queries.ts"
import { NotFoundView, RootView } from "./RootView.tsx"
import { home, postRoute } from "./routes.ts"
import { PostsLive } from "./server/Posts.ts"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.on(home, FeedPage), Router.on(postRoute, PostPage)],
        otherwise: NotFoundView,
      }),
    }
  }),
)(RootView)

export const layer = Layer.mergeAll(
  FeedStore.layer(),
  PostsQuery.live,
  PostQuery.live,
  Router.Router.layerBrowser,
).pipe(Layer.provide(PostsLive))
