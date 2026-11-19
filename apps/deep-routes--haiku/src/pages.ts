import { Effect } from "effect"
import { Router, View } from "spar"
import { companyPage } from "./routes.ts"
import { EmptyCrumbsView, HomeView, NotFoundView } from "./views.tsx"

export const HomePage = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    return { link: router.link(companyPage, { company: "acme" }) }
  }),
)(HomeView)

export const NotFoundPage = View.connect(() => Effect.succeed({}))(NotFoundView)

export const EmptyCrumbs = View.connect(() => Effect.succeed({}))(EmptyCrumbsView)
