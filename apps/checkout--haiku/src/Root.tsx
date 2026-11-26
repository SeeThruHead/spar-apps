import { compose, withHandlers } from "spar"
import { Cart } from "./Cart.tsx"
import { Checkout } from "./Checkout.tsx"
import { ServerOrders } from "./ServerOrders.tsx"

export const Root = compose(withHandlers(() => ({})))(() => (
  <main>
    <h1>Your cart</h1>
    <Cart />
    <Checkout />
    <ServerOrders />
  </main>
))
