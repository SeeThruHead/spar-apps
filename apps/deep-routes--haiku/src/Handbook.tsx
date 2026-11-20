import { Effect, Option, Schema } from "effect"
import { Props, Reactive, Router, Show, View, compose, withProps, withQuery, withStore } from "spar"
import {
  AuthorQuery,
  CompanyQuery,
  DepartmentQuery,
  DocumentQuery,
  MemberQuery,
  TeamQuery,
} from "./queries.ts"
import {
  CompanyParams,
  DepartmentParams,
  DocumentParams,
  MemberParams,
  TeamParams,
  companyLayout,
  companyPath,
  departmentLayout,
  departmentPath,
  documentPath,
  home,
  memberLayout,
  memberPath,
  teamLayout,
  teamPath,
} from "./routes.ts"

const loaded = (status: string): boolean => status === "loaded"

const notLoaded = (status: string): boolean => status !== "loaded"

const nameOf = (found: { readonly name: string } | null): string => found?.name ?? ""

const titleOf = (found: { readonly title: string } | null): string => found?.title ?? ""

const NotFoundView = View.make("NotFound", {}, () => <h1>Not found</h1>)

const NoCrumbs = View.make("NoCrumbs", {}, () => <ol />)

const HomeView = compose(
  withStore(Router.Router, (router) => ({
    follow: router.followLinks,
    acmeHref: router.link(companyPath, { company: "acme" }).href,
  })),
)((props) => (
  <section>
    <h1>Handbook</h1>
    <p onClick={props.follow}>
      <a href={props.acmeHref}>Acme</a>
    </p>
  </section>
))

const withCompanyLinks = (props: {
  readonly params: Reactive.Reactive<typeof CompanyParams.Type>
}) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    follow: router.followLinks,
    departmentHref: Reactive.map(
      props.params,
      (now) => router.link(departmentPath, { ...now, department: "eng" }).href,
    ),
  }))

const withDepartmentLinks = (props: {
  readonly params: Reactive.Reactive<typeof DepartmentParams.Type>
}) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    follow: router.followLinks,
    teamHref: Reactive.map(
      props.params,
      (now) => router.link(teamPath, { ...now, team: "core" }).href,
    ),
  }))

const withTeamLinks = (props: { readonly params: Reactive.Reactive<typeof TeamParams.Type> }) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    follow: router.followLinks,
    memberHref: Reactive.map(
      props.params,
      (now) => router.link(memberPath, { ...now, member: "ada" }).href,
    ),
  }))

const withMemberLinks = (props: {
  readonly params: Reactive.Reactive<typeof MemberParams.Type>
}) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    follow: router.followLinks,
    onboardingHref: Reactive.map(
      props.params,
      (now) => router.link(documentPath, { ...now, doc: "onboarding" }).href,
    ),
    travelHref: Reactive.map(
      props.params,
      (now) => router.link(documentPath, { ...now, doc: "travel" }).href,
    ),
  }))

const DocumentPage = compose(
  withProps({ params: Props.Reactive(DocumentParams) }),
  withQuery("document", DocumentQuery, (props) => Reactive.map(props.params, (now) => now.doc)),
  withQuery("author", AuthorQuery, (props) =>
    Reactive.map(props.document.value, (found) => Option.fromNullishOr(found?.authorId)),
  ),
)((props) => (
  <section role="region" aria-label="Document">
    <Show when={Reactive.map(props.document.status, loaded)}>
      <h2>{Reactive.map(props.document.value, titleOf)}</h2>
    </Show>
    <Show when={Reactive.map(props.document.status, notLoaded)}>
      <p role="status">Loading</p>
    </Show>
    <Show when={Reactive.map(props.author.status, loaded)}>
      <p>Written by {Reactive.map(props.author.value, nameOf)}</p>
    </Show>
    <Show when={Reactive.map(props.author.status, notLoaded)}>
      <p role="status">Loading author</p>
    </Show>
  </section>
))

const withMemberInner = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(documentPath, DocumentPage)],
      otherwise: NotFoundView,
    }),
    (inner) => ({ inner }),
  )

const MemberLeaf = compose(
  withProps({ params: Props.Reactive(MemberParams) }),
  withQuery("member", MemberQuery, (props) => Reactive.map(props.params, (now) => now.member)),
  withMemberLinks,
)((props) => (
  <section role="region" aria-label="Member">
    <Show when={Reactive.map(props.member.status, loaded)}>
      <h2>{Reactive.map(props.member.value, nameOf)}</h2>
    </Show>
    <Show when={Reactive.map(props.member.status, notLoaded)}>
      <p role="status">Loading</p>
    </Show>
    <p onClick={props.follow}>
      <a href={props.onboardingHref}>Onboarding</a>
    </p>
    <p onClick={props.follow}>
      <a href={props.travelHref}>Travel</a>
    </p>
  </section>
))

const MemberNode = compose(
  withProps({ params: Props.Reactive(MemberParams) }),
  withQuery("member", MemberQuery, (props) => Reactive.map(props.params, (now) => now.member)),
  withMemberLinks,
  withMemberInner,
)((props) => (
  <section role="region" aria-label="Member">
    <Show when={Reactive.map(props.member.status, loaded)}>
      <h2>{Reactive.map(props.member.value, nameOf)}</h2>
    </Show>
    <Show when={Reactive.map(props.member.status, notLoaded)}>
      <p role="status">Loading</p>
    </Show>
    <p onClick={props.follow}>
      <a href={props.onboardingHref}>Onboarding</a>
    </p>
    <p onClick={props.follow}>
      <a href={props.travelHref}>Travel</a>
    </p>
    {props.inner}
  </section>
))

const withTeamInner = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(memberPath, MemberLeaf), Router.live(memberLayout, MemberNode)],
      otherwise: NotFoundView,
    }),
    (inner) => ({ inner }),
  )

const TeamLeaf = compose(
  withProps({ params: Props.Reactive(TeamParams) }),
  withQuery("team", TeamQuery, (props) => Reactive.map(props.params, (now) => now.team)),
  withTeamLinks,
)((props) => (
  <section role="region" aria-label="Team">
    <Show when={Reactive.map(props.team.status, loaded)}>
      <h2>{Reactive.map(props.team.value, nameOf)}</h2>
    </Show>
    <Show when={Reactive.map(props.team.status, notLoaded)}>
      <p role="status">Loading</p>
    </Show>
    <p onClick={props.follow}>
      <a href={props.memberHref}>Ada</a>
    </p>
  </section>
))

const TeamNode = compose(
  withProps({ params: Props.Reactive(TeamParams) }),
  withQuery("team", TeamQuery, (props) => Reactive.map(props.params, (now) => now.team)),
  withTeamLinks,
  withTeamInner,
)((props) => (
  <section role="region" aria-label="Team">
    <Show when={Reactive.map(props.team.status, loaded)}>
      <h2>{Reactive.map(props.team.value, nameOf)}</h2>
    </Show>
    <Show when={Reactive.map(props.team.status, notLoaded)}>
      <p role="status">Loading</p>
    </Show>
    <p onClick={props.follow}>
      <a href={props.memberHref}>Ada</a>
    </p>
    {props.inner}
  </section>
))

const withDepartmentInner = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(teamPath, TeamLeaf), Router.live(teamLayout, TeamNode)],
      otherwise: NotFoundView,
    }),
    (inner) => ({ inner }),
  )

const DepartmentLeaf = compose(
  withProps({ params: Props.Reactive(DepartmentParams) }),
  withQuery("department", DepartmentQuery, (props) =>
    Reactive.map(props.params, (now) => now.department),
  ),
  withDepartmentLinks,
)((props) => (
  <section role="region" aria-label="Department">
    <Show when={Reactive.map(props.department.status, loaded)}>
      <h2>{Reactive.map(props.department.value, nameOf)}</h2>
    </Show>
    <Show when={Reactive.map(props.department.status, notLoaded)}>
      <p role="status">Loading</p>
    </Show>
    <p onClick={props.follow}>
      <a href={props.teamHref}>Core team</a>
    </p>
  </section>
))

const DepartmentNode = compose(
  withProps({ params: Props.Reactive(DepartmentParams) }),
  withQuery("department", DepartmentQuery, (props) =>
    Reactive.map(props.params, (now) => now.department),
  ),
  withDepartmentLinks,
  withDepartmentInner,
)((props) => (
  <section role="region" aria-label="Department">
    <Show when={Reactive.map(props.department.status, loaded)}>
      <h2>{Reactive.map(props.department.value, nameOf)}</h2>
    </Show>
    <Show when={Reactive.map(props.department.status, notLoaded)}>
      <p role="status">Loading</p>
    </Show>
    <p onClick={props.follow}>
      <a href={props.teamHref}>Core team</a>
    </p>
    {props.inner}
  </section>
))

const withCompanyInner = () =>
  Effect.map(
    Router.outlet({
      routes: [
        Router.live(departmentPath, DepartmentLeaf),
        Router.live(departmentLayout, DepartmentNode),
      ],
      otherwise: NotFoundView,
    }),
    (inner) => ({ inner }),
  )

const CompanyLeaf = compose(
  withProps({ params: Props.Reactive(CompanyParams) }),
  withQuery("company", CompanyQuery, (props) => Reactive.map(props.params, (now) => now.company)),
  withCompanyLinks,
)((props) => (
  <section role="region" aria-label="Company">
    <Show when={Reactive.map(props.company.status, loaded)}>
      <h2>{Reactive.map(props.company.value, nameOf)}</h2>
    </Show>
    <Show when={Reactive.map(props.company.status, notLoaded)}>
      <p role="status">Loading</p>
    </Show>
    <p onClick={props.follow}>
      <a href={props.departmentHref}>Engineering</a>
    </p>
  </section>
))

const CompanyNode = compose(
  withProps({ params: Props.Reactive(CompanyParams) }),
  withQuery("company", CompanyQuery, (props) => Reactive.map(props.params, (now) => now.company)),
  withCompanyLinks,
  withCompanyInner,
)((props) => (
  <section role="region" aria-label="Company">
    <Show when={Reactive.map(props.company.status, loaded)}>
      <h2>{Reactive.map(props.company.value, nameOf)}</h2>
    </Show>
    <Show when={Reactive.map(props.company.status, notLoaded)}>
      <p role="status">Loading</p>
    </Show>
    <p onClick={props.follow}>
      <a href={props.departmentHref}>Engineering</a>
    </p>
    {props.inner}
  </section>
))

const withCompanyCrumbs = (props: { readonly company: string }) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    follow: router.followLinks,
    companyHref: router.link(companyPath, { company: props.company }).href,
  }))

const withDepartmentCrumbs = (props: { readonly company: string; readonly department: string }) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    follow: router.followLinks,
    companyHref: router.link(companyPath, { company: props.company }).href,
    departmentHref: router.link(departmentPath, {
      company: props.company,
      department: props.department,
    }).href,
  }))

const withTeamCrumbs = (props: {
  readonly company: string
  readonly department: string
  readonly team: string
}) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    follow: router.followLinks,
    companyHref: router.link(companyPath, { company: props.company }).href,
    departmentHref: router.link(departmentPath, {
      company: props.company,
      department: props.department,
    }).href,
    teamHref: router.link(teamPath, {
      company: props.company,
      department: props.department,
      team: props.team,
    }).href,
  }))

const withMemberCrumbs = (props: {
  readonly company: string
  readonly department: string
  readonly team: string
  readonly member: string
}) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    follow: router.followLinks,
    companyHref: router.link(companyPath, { company: props.company }).href,
    departmentHref: router.link(departmentPath, {
      company: props.company,
      department: props.department,
    }).href,
    teamHref: router.link(teamPath, {
      company: props.company,
      department: props.department,
      team: props.team,
    }).href,
    memberHref: router.link(memberPath, {
      company: props.company,
      department: props.department,
      team: props.team,
      member: props.member,
    }).href,
  }))

const withDocumentCrumbs = (props: {
  readonly company: string
  readonly department: string
  readonly team: string
  readonly member: string
  readonly doc: string
}) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    follow: router.followLinks,
    companyHref: router.link(companyPath, { company: props.company }).href,
    departmentHref: router.link(departmentPath, {
      company: props.company,
      department: props.department,
    }).href,
    teamHref: router.link(teamPath, {
      company: props.company,
      department: props.department,
      team: props.team,
    }).href,
    memberHref: router.link(memberPath, {
      company: props.company,
      department: props.department,
      team: props.team,
      member: props.member,
    }).href,
    docHref: router.link(documentPath, {
      company: props.company,
      department: props.department,
      team: props.team,
      member: props.member,
      doc: props.doc,
    }).href,
  }))

const CrumbCompany = compose(
  withProps({ company: Schema.String }),
  withCompanyCrumbs,
)((props) => (
  <ol onClick={props.follow}>
    <li>
      <a href={props.companyHref}>{props.company}</a>
    </li>
  </ol>
))

const CrumbDepartment = compose(
  withProps({ company: Schema.String, department: Schema.String }),
  withDepartmentCrumbs,
)((props) => (
  <ol onClick={props.follow}>
    <li>
      <a href={props.companyHref}>{props.company}</a>
    </li>
    <li>
      <a href={props.departmentHref}>{props.department}</a>
    </li>
  </ol>
))

const CrumbTeam = compose(
  withProps({ company: Schema.String, department: Schema.String, team: Schema.String }),
  withTeamCrumbs,
)((props) => (
  <ol onClick={props.follow}>
    <li>
      <a href={props.companyHref}>{props.company}</a>
    </li>
    <li>
      <a href={props.departmentHref}>{props.department}</a>
    </li>
    <li>
      <a href={props.teamHref}>{props.team}</a>
    </li>
  </ol>
))

const CrumbMember = compose(
  withProps({
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
  }),
  withMemberCrumbs,
)((props) => (
  <ol onClick={props.follow}>
    <li>
      <a href={props.companyHref}>{props.company}</a>
    </li>
    <li>
      <a href={props.departmentHref}>{props.department}</a>
    </li>
    <li>
      <a href={props.teamHref}>{props.team}</a>
    </li>
    <li>
      <a href={props.memberHref}>{props.member}</a>
    </li>
  </ol>
))

const CrumbDocument = compose(
  withProps({
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
    doc: Schema.String,
  }),
  withDocumentCrumbs,
)((props) => (
  <ol onClick={props.follow}>
    <li>
      <a href={props.companyHref}>{props.company}</a>
    </li>
    <li>
      <a href={props.departmentHref}>{props.department}</a>
    </li>
    <li>
      <a href={props.teamHref}>{props.team}</a>
    </li>
    <li>
      <a href={props.memberHref}>{props.member}</a>
    </li>
    <li>
      <a href={props.docHref}>{props.doc}</a>
    </li>
  </ol>
))

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [
        Router.on(home, HomeView),
        Router.live(companyPath, CompanyLeaf),
        Router.live(companyLayout, CompanyNode),
      ],
      otherwise: NotFoundView,
    }),
    (page) => ({ page }),
  )

const withCrumbs = () =>
  Effect.map(
    Router.outlet({
      routes: [
        Router.on(home, NoCrumbs),
        Router.on(companyPath, CrumbCompany),
        Router.on(departmentPath, CrumbDepartment),
        Router.on(teamPath, CrumbTeam),
        Router.on(memberPath, CrumbMember),
        Router.on(documentPath, CrumbDocument),
      ],
      otherwise: NoCrumbs,
    }),
    (crumbs) => ({ crumbs }),
  )

export const Root = compose(withPage, withCrumbs)((props) => (
  <div class="handbook">
    <nav aria-label="Breadcrumbs">{props.crumbs}</nav>
    <main>{props.page}</main>
  </div>
))
