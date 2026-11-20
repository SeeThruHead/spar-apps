import { Props, View } from "spar"

export const AppView = View.make(
  "AppView",
  {
    page: Props.Element,
  },
  (props) => <main class="booking">{props.page}</main>,
)
