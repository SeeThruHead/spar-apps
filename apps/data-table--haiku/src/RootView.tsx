import { Props, View } from "spar"

export const RootView = View.make(
  "RootView",
  { page: Props.Element },
  (props) => <main class="orders-app">{props.page}</main>,
)

export const MissingView = View.make("MissingView", {}, () => <p>Nothing is here.</p>)
