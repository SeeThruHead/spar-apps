import { Effect, Option, Schema } from "effect"
import {
  For,
  Props,
  Reactive,
  Router,
  Show,
  compose,
  withHandlers,
  withProps,
  withQuery,
  withStore,
} from "spar"
import {
  AuthorQuery,
  CompanyQuery,
  DepartmentQuery,
  DocumentQuery,
  MemberQuery,
  TeamQuery,
} from "./queries.ts"
import {
  Company,
  Department,
  Doc,
  Member,
  Team,
  companyPage,
  companyRoute,
  departmentPage,
  departmentRoute,
  docPage,
  docRoute,
  home,
  memberPage,
  memberRoute,
  teamPage,
  teamRoute,
} from "./routes.ts"

const Nothing = compose(withProps({}))(() => <div hidden />)

const NotFound = compose(withProps({}))(() => <h1>Not found</h1>)

const withFollow = withStore(Router.Router, (router) => ({ follow: router.followLinks }))

const isLoaded = (status: string): boolean => status === "loaded"

const isPending = (status: string): boolean => status !== "loaded"

const nameOf = (found: { readonly name: string } | null): string => found?.name ?? ""

const DocumentSegment = compose(
  withProps({ params: Props.Reactive(Doc) }),
  withQuery("document", DocumentQuery, (props) => Reactive.map(props.params, (now) => now.doc)),
  withQuery("author", AuthorQuery, (props) =>
    Reactive.map(props.document.value, (found) => Option.fromNullishOr(found?.authorId)),
  ),
  withHandlers((props) => ({
    title: Reactive.map(props.document.value, (found) => found?.title ?? ""),
    loaded: Reactive.map(props.document.status, isLoaded),
    pending: Reactive.map(props.document.status, isPending),
    byline: Reactive.map(props.author.value, (found) => `Written by ${nameOf(found)}`),
    authorLoaded: Reactive.map(props.author.status, isLoaded),
    authorPending: Reactive.map(props.author.status, isPending),
  })),
)((props) => (
  <section aria-label="Document">
    <Show when={props.pending}>
      <p role="status">Loading</p>
    </Show>
    <Show when={props.loaded}>
      <h2>{props.title}</h2>
    </Show>
    <Show when={props.authorPending}>
      <p role="status">Loading author</p>
    </Show>
    <Show when={props.authorLoaded}>
      <p>{props.byline}</p>
    </Show>
  </section>
))

const withInnerMember = () =>
  Effect.map(
    Router.outlet({ routes: [Router.live(docRoute, DocumentSegment)], otherwise: Nothing }),
    (inner) => ({ inner }),
  )

const MemberSegment = compose(
  withProps({ params: Props.Reactive(Member) }),
  withQuery("member", MemberQuery, (props) => Reactive.map(props.params, (now) => now.member)),
  withHandlers((props) => ({
    name: Reactive.map(props.member.value, nameOf),
    loaded: Reactive.map(props.member.status, isLoaded),
    pending: Reactive.map(props.member.status, isPending),
    onboarding: Reactive.map(
      props.params,
      (now) =>
        `/c/${now.company}/d/${now.department}/t/${now.team}/m/${now.member}/doc/onboarding`,
    ),
    travel: Reactive.map(
      props.params,
      (now) => `/c/${now.company}/d/${now.department}/t/${now.team}/m/${now.member}/doc/travel`,
    ),
  })),
  withFollow,
  withInnerMember,
)((props) => (
  <section aria-label="Member">
    <Show when={props.pending}>
      <p role="status">Loading</p>
    </Show>
    <Show when={props.loaded}>
      <h2>{props.name}</h2>
    </Show>
    <p>
      <a href={props.onboarding} onClick={props.follow}>
        Onboarding
      </a>{" "}
      <a href={props.travel} onClick={props.follow}>
        Travel
      </a>
    </p>
    {props.inner}
  </section>
))

const withInnerTeam = () =>
  Effect.map(
    Router.outlet({ routes: [Router.live(memberRoute, MemberSegment)], otherwise: Nothing }),
    (inner) => ({ inner }),
  )

const TeamSegment = compose(
  withProps({ params: Props.Reactive(Team) }),
  withQuery("team", TeamQuery, (props) => Reactive.map(props.params, (now) => now.team)),
  withHandlers((props) => ({
    name: Reactive.map(props.team.value, nameOf),
    loaded: Reactive.map(props.team.status, isLoaded),
    pending: Reactive.map(props.team.status, isPending),
    ada: Reactive.map(
      props.params,
      (now) => `/c/${now.company}/d/${now.department}/t/${now.team}/m/ada`,
    ),
  })),
  withFollow,
  withInnerTeam,
)((props) => (
  <section aria-label="Team">
    <Show when={props.pending}>
      <p role="status">Loading</p>
    </Show>
    <Show when={props.loaded}>
      <h2>{props.name}</h2>
    </Show>
    <p>
      <a href={props.ada} onClick={props.follow}>
        Ada
      </a>
    </p>
    {props.inner}
  </section>
))

const withInnerDepartment = () =>
  Effect.map(
    Router.outlet({ routes: [Router.live(teamRoute, TeamSegment)], otherwise: Nothing }),
    (inner) => ({ inner }),
  )

const DepartmentSegment = compose(
  withProps({ params: Props.Reactive(Department) }),
  withQuery("department", DepartmentQuery, (props) =>
    Reactive.map(props.params, (now) => now.department),
  ),
  withHandlers((props) => ({
    name: Reactive.map(props.department.value, nameOf),
    loaded: Reactive.map(props.department.status, isLoaded),
    pending: Reactive.map(props.department.status, isPending),
    core: Reactive.map(props.params, (now) => `/c/${now.company}/d/${now.department}/t/core`),
  })),
  withFollow,
  withInnerDepartment,
)((props) => (
  <section aria-label="Department">
    <Show when={props.pending}>
      <p role="status">Loading</p>
    </Show>
    <Show when={props.loaded}>
      <h2>{props.name}</h2>
    </Show>
    <p>
      <a href={props.core} onClick={props.follow}>
        Core team
      </a>
    </p>
    {props.inner}
  </section>
))

const withInnerCompany = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(departmentRoute, DepartmentSegment)],
      otherwise: Nothing,
    }),
    (inner) => ({ inner }),
  )

const CompanySegment = compose(
  withProps({ params: Props.Reactive(Company) }),
  withQuery("company", CompanyQuery, (props) => Reactive.map(props.params, (now) => now.company)),
  withHandlers((props) => ({
    name: Reactive.map(props.company.value, nameOf),
    loaded: Reactive.map(props.company.status, isLoaded),
    pending: Reactive.map(props.company.status, isPending),
    eng: Reactive.map(props.params, (now) => `/c/${now.company}/d/eng`),
  })),
  withFollow,
  withInnerCompany,
)((props) => (
  <section aria-label="Company">
    <Show when={props.pending}>
      <p role="status">Loading</p>
    </Show>
    <Show when={props.loaded}>
      <h2>{props.name}</h2>
    </Show>
    <p>
      <a href={props.eng} onClick={props.follow}>
        Engineering
      </a>
    </p>
    {props.inner}
  </section>
))

const HomePage = compose(
  withProps({}),
  withFollow,
)((props) => (
  <section>
    <h1>Handbook</h1>
    <p>
      <a href="/c/acme" onClick={props.follow}>
        Acme
      </a>
    </p>
  </section>
))

const CrumbItem = Schema.Struct({ href: Schema.String, label: Schema.String })

const prefixes = ["c", "d", "t", "m", "doc"]

const crumbsOf = (ids: ReadonlyArray<string>): ReadonlyArray<typeof CrumbItem.Type> =>
  ids.map((id, index) => ({
    label: id,
    href: `/${ids
      .slice(0, index + 1)
      .map((part, at) => `${prefixes[at] ?? "x"}/${part}`)
      .join("/")}`,
  }))

const Crumbs = compose(
  withProps({ items: Schema.Array(CrumbItem) }),
  withFollow,
)((props) => (
  <nav aria-label="Breadcrumbs">
    <ul>
      <For each={props.items} by={(item) => item.href}>
        {(item) => (
          <li>
            <a href={Reactive.map(item, (now) => now.href)} onClick={props.follow}>
              {Reactive.map(item, (now) => now.label)}
            </a>
          </li>
        )}
      </For>
    </ul>
  </nav>
))

const CompanyCrumbs = compose(withProps({ company: Schema.String }))((props) => (
  <Crumbs items={crumbsOf([props.company])} />
))

const DepartmentCrumbs = compose(
  withProps({ company: Schema.String, department: Schema.String }),
)((props) => <Crumbs items={crumbsOf([props.company, props.department])} />)

const TeamCrumbs = compose(
  withProps({ company: Schema.String, department: Schema.String, team: Schema.String }),
)((props) => <Crumbs items={crumbsOf([props.company, props.department, props.team])} />)

const MemberCrumbs = compose(
  withProps({
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
  }),
)((props) => (
  <Crumbs items={crumbsOf([props.company, props.department, props.team, props.member])} />
))

const DocCrumbs = compose(
  withProps({
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
    doc: Schema.String,
  }),
)((props) => (
  <Crumbs
    items={crumbsOf([props.company, props.department, props.team, props.member, props.doc])}
  />
))

const withCrumbs = () =>
  Effect.map(
    Router.outlet({
      routes: [
        Router.on(companyPage, CompanyCrumbs),
        Router.on(departmentPage, DepartmentCrumbs),
        Router.on(teamPage, TeamCrumbs),
        Router.on(memberPage, MemberCrumbs),
        Router.on(docPage, DocCrumbs),
      ],
      otherwise: Nothing,
    }),
    (crumbs) => ({ crumbs }),
  )

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.on(home, HomePage), Router.live(companyRoute, CompanySegment)],
      otherwise: NotFound,
    }),
    (page) => ({ page }),
  )

export const Handbook = compose(
  withCrumbs,
  withPage,
)((props) => (
  <div class="handbook">
    {props.crumbs}
    <main>{props.page}</main>
  </div>
))
