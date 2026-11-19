import { Effect } from "effect"
import { Router, View } from "spar"
import { CrumbsFive, CrumbsFour, CrumbsOne, CrumbsThree, CrumbsTwo } from "./crumbs.ts"
import { CompanyLevel } from "./levels.ts"
import { EmptyCrumbs, HomePage, NotFoundPage } from "./pages.ts"
import {
  companyLayer,
  companyPage,
  departmentPage,
  docPage,
  home,
  memberPage,
  teamPage,
} from "./routes.ts"
import { ShellView } from "./views.tsx"

export const Shell = View.connect(
  Effect.fnUntraced(function* () {
    return {
      crumbs: yield* Router.outlet({
        routes: [
          Router.on(companyPage, CrumbsOne),
          Router.on(departmentPage, CrumbsTwo),
          Router.on(teamPage, CrumbsThree),
          Router.on(memberPage, CrumbsFour),
          Router.on(docPage, CrumbsFive),
        ],
        otherwise: EmptyCrumbs,
      }),
      page: yield* Router.outlet({
        routes: [Router.on(home, HomePage), Router.live(companyLayer, CompanyLevel)],
        otherwise: NotFoundPage,
      }),
    }
  }),
)(ShellView)
