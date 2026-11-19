import { Props, View } from "spar"

export const MissingView = View.make("MissingView", {}, () => <p>Page not found</p>)

export const ShellView = View.make("ShellView", { page: Props.Element }, (props) => (
  <div class="shell">{props.page}</div>
))
