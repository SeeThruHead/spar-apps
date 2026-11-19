import { Effect } from "effect"
import { Router, View } from "spar"
import { Crumbs1, Crumbs2, Crumbs3, Crumbs4, Crumbs5 } from "./Crumbs.ts"
import { CompanySegment } from "./Levels.ts"
import {
  companyPage,
  companyRoute,
  departmentPage,
  documentPage,
  home,
  memberPage,
  teamPage,
} from "./routes.ts"
import { EmptyView, HomeView, MissingView, ShellView } from "./Views.tsx"

const HomePage = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    return { acme: router.link(companyPage, { company: "acme" }) }
  }),
)(HomeView)

export const Shell = View.connect(
  Effect.fnUntraced(function* () {
    return {
      crumbs: yield* Router.outlet({
        routes: [
          Router.on(companyPage, Crumbs1),
          Router.on(departmentPage, Crumbs2),
          Router.on(teamPage, Crumbs3),
          Router.on(memberPage, Crumbs4),
          Router.on(documentPage, Crumbs5),
        ],
        otherwise: EmptyView,
      }),
      page: yield* Router.outlet({
        routes: [Router.on(home, HomePage), Router.live(companyRoute, CompanySegment)],
        otherwise: MissingView,
      }),
    }
  }),
)(ShellView)
