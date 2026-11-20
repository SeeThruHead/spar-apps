import { Effect } from "effect"
import { Router, View } from "spar"
import {
  companyPath,
  companyRoute,
  departmentRoute,
  documentRoute,
  home,
  memberRoute,
  teamRoute,
} from "./routes.ts"
import { CompanySegment } from "./segments.ts"
import {
  CompanyTrail,
  DepartmentTrail,
  DocumentTrail,
  MemberTrail,
  TeamTrail,
} from "./trails.ts"
import { HomeView, NoTrailView, NotFoundView, ShellView } from "./views.tsx"

const Home = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    return { acme: router.link(companyPath, { company: "acme" }) }
  }),
)(HomeView)

export const Shell = View.connect(
  Effect.fnUntraced(function* () {
    return {
      crumbs: yield* Router.outlet({
        routes: [
          Router.on(documentRoute, DocumentTrail),
          Router.on(memberRoute, MemberTrail),
          Router.on(teamRoute, TeamTrail),
          Router.on(departmentRoute, DepartmentTrail),
          Router.on(companyRoute, CompanyTrail),
        ],
        otherwise: NoTrailView,
      }),
      page: yield* Router.outlet({
        routes: [Router.on(home, Home), Router.live(companyRoute, CompanySegment)],
        otherwise: NotFoundView,
      }),
    }
  }),
)(ShellView)
