import { Effect, Option, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import {
  Reactive,
  Router,
  Show,
  View,
  compose,
  withEffectProps,
  withHandlers,
  withProps,
  withQuery,
  withStore,
} from "spar"
import type { Query } from "spar"
import type { Doc, Named } from "./model.ts"
import {
  AuthorQuery,
  CompanyQuery,
  DepartmentQuery,
  DocumentQuery,
  MemberQuery,
  TeamQuery,
} from "./queries.ts"
import {
  companyLayout,
  companyRoute,
  departmentLayout,
  departmentRoute,
  documentRoute,
  homeRoute,
  memberLayout,
  memberRoute,
  teamLayout,
  teamRoute,
} from "./routes.ts"

type Answer<A> = AsyncResult.AsyncResult<A, never>

type CompanyPath = { readonly company: string }
type DepartmentPath = CompanyPath & { readonly department: string }
type TeamPath = DepartmentPath & { readonly team: string }
type MemberPath = TeamPath & { readonly member: string }
type DocumentPath = MemberPath & { readonly doc: string }

function valueOf<A>(result: Answer<A>): A | null {
  return Option.getOrNull(AsyncResult.value(result))
}

function readyOf<A>(result: Answer<A>): boolean {
  return AsyncResult.isSuccess(result)
}

function pendingOf<A>(result: Answer<A>): boolean {
  return !AsyncResult.isSuccess(result)
}

function nameOf(result: Answer<Named>): string {
  return valueOf(result)?.name ?? ""
}

function titleOf(result: Answer<Doc>): string {
  return valueOf(result)?.title ?? ""
}

function authorIdOf(result: Answer<Doc>): Option.Option<string> {
  return Option.fromNullishOr(valueOf(result)?.authorId)
}

function withNamed(props: { readonly region: Query.Handle<Named, never> }) {
  return {
    name: Reactive.map(props.region.result, nameOf),
    ready: Reactive.map(props.region.result, readyOf),
    pending: Reactive.map(props.region.result, pendingOf),
  }
}

function withDocument(props: {
  readonly region: Query.Handle<Doc, never>
  readonly author: Query.Handle<Named, never>
}) {
  return {
    name: Reactive.map(props.region.result, titleOf),
    ready: Reactive.map(props.region.result, readyOf),
    pending: Reactive.map(props.region.result, pendingOf),
    authorText: Reactive.map(props.author.result, (result) => `Written by ${nameOf(result)}`),
    authorReady: Reactive.map(props.author.result, readyOf),
    authorPending: Reactive.map(props.author.result, pendingOf),
  }
}

const NotFound = View.make("NotFound", {}, () => <h1>Not found</h1>)

const companyLinks = Effect.fnUntraced(function* (props: CompanyPath) {
  const router = yield* Router.Router
  return {
    next: router.link(departmentRoute, { company: props.company, department: "eng" }),
    companyCrumb: router.link(companyRoute, { company: props.company }),
  }
})

const departmentLinks = Effect.fnUntraced(function* (props: DepartmentPath) {
  const router = yield* Router.Router
  return {
    next: router.link(teamRoute, {
      company: props.company,
      department: props.department,
      team: "core",
    }),
    companyCrumb: router.link(companyRoute, { company: props.company }),
    departmentCrumb: router.link(departmentRoute, {
      company: props.company,
      department: props.department,
    }),
  }
})

const teamLinks = Effect.fnUntraced(function* (props: TeamPath) {
  const router = yield* Router.Router
  return {
    next: router.link(memberRoute, {
      company: props.company,
      department: props.department,
      team: props.team,
      member: "ada",
    }),
    companyCrumb: router.link(companyRoute, { company: props.company }),
    departmentCrumb: router.link(departmentRoute, {
      company: props.company,
      department: props.department,
    }),
    teamCrumb: router.link(teamRoute, {
      company: props.company,
      department: props.department,
      team: props.team,
    }),
  }
})

const memberLinks = Effect.fnUntraced(function* (props: MemberPath) {
  const router = yield* Router.Router
  return {
    onboarding: router.link(documentRoute, {
      company: props.company,
      department: props.department,
      team: props.team,
      member: props.member,
      doc: "onboarding",
    }),
    travel: router.link(documentRoute, {
      company: props.company,
      department: props.department,
      team: props.team,
      member: props.member,
      doc: "travel",
    }),
    companyCrumb: router.link(companyRoute, { company: props.company }),
    departmentCrumb: router.link(departmentRoute, {
      company: props.company,
      department: props.department,
    }),
    teamCrumb: router.link(teamRoute, {
      company: props.company,
      department: props.department,
      team: props.team,
    }),
    memberCrumb: router.link(memberRoute, {
      company: props.company,
      department: props.department,
      team: props.team,
      member: props.member,
    }),
  }
})

const documentLinks = Effect.fnUntraced(function* (props: DocumentPath) {
  const router = yield* Router.Router
  return {
    companyCrumb: router.link(companyRoute, { company: props.company }),
    departmentCrumb: router.link(departmentRoute, {
      company: props.company,
      department: props.department,
    }),
    teamCrumb: router.link(teamRoute, {
      company: props.company,
      department: props.department,
      team: props.team,
    }),
    memberCrumb: router.link(memberRoute, {
      company: props.company,
      department: props.department,
      team: props.team,
      member: props.member,
    }),
    docCrumb: router.link(documentRoute, {
      company: props.company,
      department: props.department,
      team: props.team,
      member: props.member,
      doc: props.doc,
    }),
  }
})

const DocumentPage = compose(
  withProps({
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
    doc: Schema.String,
  }),
  withQuery("region", DocumentQuery, (props) => props.doc),
  withQuery("author", AuthorQuery, (props) => Reactive.map(props.region.result, authorIdOf)),
  withHandlers(withDocument),
  withEffectProps(documentLinks),
)((props) => (
  <section role="region" aria-label="Document">
    <Show when={props.ready}>
      <h2>{props.name}</h2>
    </Show>
    <Show when={props.pending}>
      <p role="status">Loading</p>
    </Show>
    <Show when={props.authorReady}>
      <p>{props.authorText}</p>
    </Show>
    <Show when={props.authorPending}>
      <p role="status">Loading author</p>
    </Show>
    <nav aria-label="Breadcrumbs">
      <a href={props.companyCrumb.href} onClick={props.companyCrumb.onClick}>
        {props.company}
      </a>
      <a href={props.departmentCrumb.href} onClick={props.departmentCrumb.onClick}>
        {props.department}
      </a>
      <a href={props.teamCrumb.href} onClick={props.teamCrumb.onClick}>
        {props.team}
      </a>
      <a href={props.memberCrumb.href} onClick={props.memberCrumb.onClick}>
        {props.member}
      </a>
      <a href={props.docCrumb.href} onClick={props.docCrumb.onClick}>
        {props.doc}
      </a>
    </nav>
  </section>
))

const withDocumentRoutes = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.on(documentRoute, DocumentPage)],
      otherwise: NotFound,
    }),
    (inner) => ({ inner }),
  )

const MemberExact = compose(
  withProps({
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
  }),
  withQuery("region", MemberQuery, (props) => props.member),
  withHandlers(withNamed),
  withEffectProps(memberLinks),
)((props) => (
  <section role="region" aria-label="Member">
    <Show when={props.ready}>
      <h2>{props.name}</h2>
    </Show>
    <Show when={props.pending}>
      <p role="status">Loading</p>
    </Show>
    <p>
      <a href={props.onboarding.href} onClick={props.onboarding.onClick}>
        Onboarding
      </a>{" "}
      <a href={props.travel.href} onClick={props.travel.onClick}>
        Travel
      </a>
    </p>
    <nav aria-label="Breadcrumbs">
      <a href={props.companyCrumb.href} onClick={props.companyCrumb.onClick}>
        {props.company}
      </a>
      <a href={props.departmentCrumb.href} onClick={props.departmentCrumb.onClick}>
        {props.department}
      </a>
      <a href={props.teamCrumb.href} onClick={props.teamCrumb.onClick}>
        {props.team}
      </a>
      <a href={props.memberCrumb.href} onClick={props.memberCrumb.onClick}>
        {props.member}
      </a>
    </nav>
  </section>
))

const MemberLayout = compose(
  withProps({
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
  }),
  withQuery("region", MemberQuery, (props) => props.member),
  withHandlers(withNamed),
  withEffectProps(memberLinks),
  withDocumentRoutes,
)((props) => (
  <section role="region" aria-label="Member">
    <Show when={props.ready}>
      <h2>{props.name}</h2>
    </Show>
    <Show when={props.pending}>
      <p role="status">Loading</p>
    </Show>
    <p>
      <a href={props.onboarding.href} onClick={props.onboarding.onClick}>
        Onboarding
      </a>{" "}
      <a href={props.travel.href} onClick={props.travel.onClick}>
        Travel
      </a>
    </p>
    {props.inner}
  </section>
))

const withMemberRoutes = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.on(memberRoute, MemberExact), Router.on(memberLayout, MemberLayout)],
      otherwise: NotFound,
    }),
    (inner) => ({ inner }),
  )

const TeamExact = compose(
  withProps({ company: Schema.String, department: Schema.String, team: Schema.String }),
  withQuery("region", TeamQuery, (props) => props.team),
  withHandlers(withNamed),
  withEffectProps(teamLinks),
)((props) => (
  <section role="region" aria-label="Team">
    <Show when={props.ready}>
      <h2>{props.name}</h2>
    </Show>
    <Show when={props.pending}>
      <p role="status">Loading</p>
    </Show>
    <p>
      <a href={props.next.href} onClick={props.next.onClick}>
        Ada
      </a>
    </p>
    <nav aria-label="Breadcrumbs">
      <a href={props.companyCrumb.href} onClick={props.companyCrumb.onClick}>
        {props.company}
      </a>
      <a href={props.departmentCrumb.href} onClick={props.departmentCrumb.onClick}>
        {props.department}
      </a>
      <a href={props.teamCrumb.href} onClick={props.teamCrumb.onClick}>
        {props.team}
      </a>
    </nav>
  </section>
))

const TeamLayout = compose(
  withProps({ company: Schema.String, department: Schema.String, team: Schema.String }),
  withQuery("region", TeamQuery, (props) => props.team),
  withHandlers(withNamed),
  withEffectProps(teamLinks),
  withMemberRoutes,
)((props) => (
  <section role="region" aria-label="Team">
    <Show when={props.ready}>
      <h2>{props.name}</h2>
    </Show>
    <Show when={props.pending}>
      <p role="status">Loading</p>
    </Show>
    <p>
      <a href={props.next.href} onClick={props.next.onClick}>
        Ada
      </a>
    </p>
    {props.inner}
  </section>
))

const withTeamRoutes = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.on(teamRoute, TeamExact), Router.on(teamLayout, TeamLayout)],
      otherwise: NotFound,
    }),
    (inner) => ({ inner }),
  )

const DepartmentExact = compose(
  withProps({ company: Schema.String, department: Schema.String }),
  withQuery("region", DepartmentQuery, (props) => props.department),
  withHandlers(withNamed),
  withEffectProps(departmentLinks),
)((props) => (
  <section role="region" aria-label="Department">
    <Show when={props.ready}>
      <h2>{props.name}</h2>
    </Show>
    <Show when={props.pending}>
      <p role="status">Loading</p>
    </Show>
    <p>
      <a href={props.next.href} onClick={props.next.onClick}>
        Core team
      </a>
    </p>
    <nav aria-label="Breadcrumbs">
      <a href={props.companyCrumb.href} onClick={props.companyCrumb.onClick}>
        {props.company}
      </a>
      <a href={props.departmentCrumb.href} onClick={props.departmentCrumb.onClick}>
        {props.department}
      </a>
    </nav>
  </section>
))

const DepartmentLayout = compose(
  withProps({ company: Schema.String, department: Schema.String }),
  withQuery("region", DepartmentQuery, (props) => props.department),
  withHandlers(withNamed),
  withEffectProps(departmentLinks),
  withTeamRoutes,
)((props) => (
  <section role="region" aria-label="Department">
    <Show when={props.ready}>
      <h2>{props.name}</h2>
    </Show>
    <Show when={props.pending}>
      <p role="status">Loading</p>
    </Show>
    <p>
      <a href={props.next.href} onClick={props.next.onClick}>
        Core team
      </a>
    </p>
    {props.inner}
  </section>
))

const withDepartmentRoutes = () =>
  Effect.map(
    Router.outlet({
      routes: [
        Router.on(departmentRoute, DepartmentExact),
        Router.on(departmentLayout, DepartmentLayout),
      ],
      otherwise: NotFound,
    }),
    (inner) => ({ inner }),
  )

const CompanyExact = compose(
  withProps({ company: Schema.String }),
  withQuery("region", CompanyQuery, (props) => props.company),
  withHandlers(withNamed),
  withEffectProps(companyLinks),
)((props) => (
  <section role="region" aria-label="Company">
    <Show when={props.ready}>
      <h2>{props.name}</h2>
    </Show>
    <Show when={props.pending}>
      <p role="status">Loading</p>
    </Show>
    <p>
      <a href={props.next.href} onClick={props.next.onClick}>
        Engineering
      </a>
    </p>
    <nav aria-label="Breadcrumbs">
      <a href={props.companyCrumb.href} onClick={props.companyCrumb.onClick}>
        {props.company}
      </a>
    </nav>
  </section>
))

const CompanyLayout = compose(
  withProps({ company: Schema.String }),
  withQuery("region", CompanyQuery, (props) => props.company),
  withHandlers(withNamed),
  withEffectProps(companyLinks),
  withDepartmentRoutes,
)((props) => (
  <section role="region" aria-label="Company">
    <Show when={props.ready}>
      <h2>{props.name}</h2>
    </Show>
    <Show when={props.pending}>
      <p role="status">Loading</p>
    </Show>
    <p>
      <a href={props.next.href} onClick={props.next.onClick}>
        Engineering
      </a>
    </p>
    {props.inner}
  </section>
))

const Home = compose(
  withStore(Router.Router, (router) => ({
    acme: router.link(companyRoute, { company: "acme" }),
  })),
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
        Router.on(homeRoute, Home),
        Router.on(companyRoute, CompanyExact),
        Router.on(companyLayout, CompanyLayout),
      ],
      otherwise: NotFound,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <main>{props.page}</main>)
