import { Props, View } from "spar"

export const RootView = View.make("RootView", { page: Props.Element }, (props) => (
  <div class="app">{props.page}</div>
))

export const MissingPageView = View.make("MissingPageView", {}, () => (
  <main>
    <h1>Page not found</h1>
  </main>
))
