import { Effect } from "effect"
import { Router, View, compose } from "spar"
import { FeedPage } from "./FeedPage.tsx"
import { PostPage } from "./PostPage.tsx"
import { home, postRoute } from "./routes.ts"

const MissingPageView = View.make("MissingPage", {}, () => (
  <main>
    <h1>Page not found</h1>
  </main>
))

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.on(home, FeedPage), Router.on(postRoute, PostPage)],
      otherwise: MissingPageView,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <div class="app">{props.page}</div>)
