import { Effect } from "effect"
import { Router, compose } from "spar"
import { CompanyPage, DepartmentPage, DocumentPage, HomePage, MemberPage, TeamPage } from "./Pages.tsx"
import {
  companyRoute,
  departmentRoute,
  docRoute,
  homeRoute,
  memberRoute,
  teamRoute,
} from "./routes.ts"

const withNothing = () => Effect.succeed({ label: "Not found" })

const NotFound = compose(withNothing)((props) => <h1>{props.label}</h1>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [
        Router.on(homeRoute, HomePage),
        Router.on(companyRoute, CompanyPage),
        Router.on(departmentRoute, DepartmentPage),
        Router.on(teamRoute, TeamPage),
        Router.on(memberRoute, MemberPage),
        Router.on(docRoute, DocumentPage),
      ],
      otherwise: NotFound,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <main class="handbook">{props.page}</main>)
