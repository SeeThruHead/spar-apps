import { Effect, Schema } from "effect"
import { Props, Router, View } from "spar"
import { BreadcrumbView } from "./BreadcrumbView.tsx"
import { listRoute } from "./routes.ts"

export const Breadcrumb = View.taking(
  { item: Props.Reactive(Schema.String), crumb: Schema.String },
  Effect.fnUntraced(function* ({ item, crumb }) {
    const router = yield* Router.Router
    const project = yield* item.get

    return { link: router.link(listRoute, { project }), crumb }
  }),
)(BreadcrumbView)
