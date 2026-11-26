import { Effect } from "effect"
import { Router, compose, withStore } from "spar"
import { CompanyCrumbs, DepartmentCrumbs, DocumentCrumbs, MemberCrumbs, TeamCrumbs } from "./Crumbs.tsx"
import { Blank, CompanyLayout, CompanyLeaf, NotFoundView } from "./Regions.tsx"
import {
  companyLayout,
  companyLeaf,
  departmentLeaf,
  docLeaf,
  home,
  memberLeaf,
  teamLeaf,
} from "./routes.ts"

const HomePage = compose(
  withStore(Router.Router, (router) => ({ acme: router.link(companyLeaf, { company: "acme" }) })),
)((props) => (
  <section>
    <h1>Handbook</h1>
    <p>
      <a href={props.acme.href} onClick={props.acme.onClick}>
        Acme
      </a>
    </p>
  </section>
))

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [
        Router.on(home, HomePage),
        Router.live(companyLeaf, CompanyLeaf),
        Router.live(companyLayout, CompanyLayout),
      ],
      otherwise: NotFoundView,
    }),
    (page) => ({ page }),
  )

const withCrumbs = () =>
  Effect.map(
    Router.outlet({
      routes: [
        Router.on(companyLeaf, CompanyCrumbs),
        Router.on(departmentLeaf, DepartmentCrumbs),
        Router.on(teamLeaf, TeamCrumbs),
        Router.on(memberLeaf, MemberCrumbs),
        Router.on(docLeaf, DocumentCrumbs),
      ],
      otherwise: Blank,
    }),
    (crumbs) => ({ crumbs }),
  )

export const Root = compose(withCrumbs, withPage)((props) => (
  <div class="app">
    {props.crumbs}
    <main>{props.page}</main>
  </div>
))
