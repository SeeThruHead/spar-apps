import { Effect } from "effect"
import { Router, compose, withProps } from "spar"
import { salesRoute } from "./routes.ts"
import { SalesPage } from "./SalesPage.tsx"

const MissingView = compose(withProps({}))((_props) => <p>Page not found.</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(salesRoute, SalesPage)],
      otherwise: MissingView,
    }),
    (page) => ({ page }),
  )

export const Shell = compose(
  withProps({}),
  withPage,
)((props) => <main class="app">{props.page}</main>)
