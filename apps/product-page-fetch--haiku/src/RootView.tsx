import { Props, View } from "spar"

export const RootView = View.make(
  "RootView",
  {
    page: Props.Element,
  },
  (props) => <div>{props.page}</div>,
)

export const MissingView = View.make("MissingView", {}, () => <p>Page not found</p>)
