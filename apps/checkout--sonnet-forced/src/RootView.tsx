import { Props, View } from "spar"

export const RootView = View.make(
  "RootView",
  { cart: Props.Element, orders: Props.Element },
  (props) => (
    <main>
      {props.cart}
      {props.orders}
    </main>
  ),
)
