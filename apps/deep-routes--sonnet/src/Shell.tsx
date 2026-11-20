import { Effect } from "effect"
import { Props, Reactive, Router, compose, withProps, withStore } from "spar"
import { CompanyPage } from "./Pages.tsx"
import {
  Company,
  Department,
  Doc,
  Member,
  Team,
  companyCrumbs,
  companyExact,
  companyRoute,
  departmentCrumbs,
  departmentExact,
  docCrumbs,
  docExact,
  home,
  memberCrumbs,
  memberExact,
  teamCrumbs,
  teamExact,
} from "./routes.ts"
import type { LinkItem } from "./routes.ts"
import { Crumbs, EmptyView, HomeView, NotFoundView } from "./Views.tsx"

const withCrumbs =
  <Params extends unknown>(make: (params: Params) => ReadonlyArray<LinkItem>) =>
  (props: { readonly params: Reactive.Reactive<Params> }) =>
    Effect.succeed({ crumbs: Reactive.map(props.params, make) })

const CompanyCrumbs = compose(
  withProps({ params: Props.Reactive(Company) }),
  withCrumbs(companyCrumbs),
)((props) => <Crumbs crumbs={props.crumbs} />)

const DepartmentCrumbs = compose(
  withProps({ params: Props.Reactive(Department) }),
  withCrumbs(departmentCrumbs),
)((props) => <Crumbs crumbs={props.crumbs} />)

const TeamCrumbs = compose(
  withProps({ params: Props.Reactive(Team) }),
  withCrumbs(teamCrumbs),
)((props) => <Crumbs crumbs={props.crumbs} />)

const MemberCrumbs = compose(
  withProps({ params: Props.Reactive(Member) }),
  withCrumbs(memberCrumbs),
)((props) => <Crumbs crumbs={props.crumbs} />)

const DocCrumbs = compose(
  withProps({ params: Props.Reactive(Doc) }),
  withCrumbs(docCrumbs),
)((props) => <Crumbs crumbs={props.crumbs} />)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [
        Router.on(home, HomeView),
        Router.live(companyRoute, CompanyPage),
        Router.live(companyExact, CompanyPage),
      ],
      otherwise: NotFoundView,
    }),
    (page) => ({ page }),
  )

const withBreadcrumbs = () =>
  Effect.map(
    Router.outlet({
      routes: [
        Router.live(companyExact, CompanyCrumbs),
        Router.live(departmentExact, DepartmentCrumbs),
        Router.live(teamExact, TeamCrumbs),
        Router.live(memberExact, MemberCrumbs),
        Router.live(docExact, DocCrumbs),
      ],
      otherwise: EmptyView,
    }),
    (breadcrumbs) => ({ breadcrumbs }),
  )

export const Shell = compose(
  withStore(Router.Router, (router) => ({ follow: router.followLinks })),
  withBreadcrumbs,
  withPage,
)((props) => (
  <div onClick={props.follow}>
    <header>{props.breadcrumbs}</header>
    <main>{props.page}</main>
  </div>
))
