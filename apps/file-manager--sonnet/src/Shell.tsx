import { Effect } from "effect"
import { Router, compose, withEffect } from "spar"
import {
  Depth1,
  Depth2,
  Depth3,
  Depth4,
  Depth5,
  Depth6,
  HomePage,
  OtherPage,
} from "./FolderPage.tsx"
import { depth1, depth2, depth3, depth4, depth5, depth6, home, homeBare, root } from "./routes.ts"

const withRedirect = withEffect(() =>
  Effect.flatMap(Effect.service(Router.Router), (router) => router.replace(home, {})),
)

const RedirectHome = compose(withRedirect)(() => <div />)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [
        Router.on(root, RedirectHome),
        Router.on(home, HomePage),
        Router.on(homeBare, HomePage),
        Router.on(depth1, Depth1),
        Router.on(depth2, Depth2),
        Router.on(depth3, Depth3),
        Router.on(depth4, Depth4),
        Router.on(depth5, Depth5),
        Router.on(depth6, Depth6),
      ],
      otherwise: OtherPage,
    }),
    (page) => ({ page }),
  )

export const Shell = compose(withPage)((props) => <div class="app">{props.page}</div>)
