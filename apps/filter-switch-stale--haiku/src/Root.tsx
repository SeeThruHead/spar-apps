import { Effect } from "effect"
import { Router, compose } from "spar"
import { ProductsPage } from "./ProductsPage.tsx"
import { productsRoute } from "./routes.ts"

export const Missing = compose(() => Effect.succeed({}))(() => <p>Page not found</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(productsRoute, ProductsPage)],
      otherwise: Missing,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => (
  <main>
    <h1>Products</h1>
    {props.page}
  </main>
))
