import { Effect } from "effect"
import { Router, View, compose } from "spar"
import { FeedPage } from "./FeedPage.tsx"
import { PostPage } from "./PostPage.tsx"
import { feedRoute, postRoute } from "./routes.ts"

const MissingPage = View.make("MissingPage", {}, () => <h1>Page not found</h1>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.on(feedRoute, FeedPage), Router.on(postRoute, PostPage)],
      otherwise: MissingPage,
    }),
    (page) => ({ page }),
  )

export const Shell = compose(withPage)((props) => <main class="page">{props.page}</main>)
