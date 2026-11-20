import { Effect } from "effect"
import { Router, compose } from "spar"
import { MissingView } from "./MissingView.tsx"
import { ProductsPage } from "./ProductsPage.tsx"
import { home } from "./routes.ts"

const withPage = () =>
  Effect.map(
    Router.outlet({ routes: [Router.live(home, ProductsPage)], otherwise: MissingView }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <main>{props.page}</main>)
