import { Props, View } from "spar"

export const RootView = View.make("RootView", { page: Props.Element }, ({ page }) => (
  <main>{page}</main>
))

export const NotFoundView = View.make("NotFoundView", {}, () => <h1>Page not found</h1>)
