import { Props, View } from "spar"

export const RootView = View.make(
  "RootView",
  {
    cart: Props.Element,
    orders: Props.Element,
  },
  (props) => (
    <main>
      <h1>Your cart</h1>
      {props.cart}
      {props.orders}
    </main>
  ),
)
