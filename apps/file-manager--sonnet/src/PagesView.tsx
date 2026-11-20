import { Props, View } from "spar"

export const PageView = View.make(
  "PageView",
  { tree: Props.Element, main: Props.Element },
  (props) => (
    <div class="app">
      <h1>Files</h1>
      {props.tree}
      <main>{props.main}</main>
    </div>
  ),
)

export const RootView = View.make("RootView", { page: Props.Element }, (props) => (
  <div class="root">{props.page}</div>
))

export const EmptyView = View.make("EmptyView", {}, () => <p>Opening Home</p>)
