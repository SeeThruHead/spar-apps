import { Effect, Option, pipe } from "effect"
import { Props, Query, Reactive, Router, View } from "spar"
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
  companyPath,
  companyRoute,
  departmentPath,
  departmentRoute,
  documentPath,
  documentRoute,
  memberPath,
  memberRoute,
  teamPath,
  teamRoute,
} from "./routes.ts"
import {
  AuthorLoadingView,
  CompanyLinksView,
  DepartmentLinksView,
  DocumentRegionView,
  HeadingView,
  LoadingView,
  MemberLinksView,
  NotFoundView,
  NothingView,
  RegionView,
  TeamLinksView,
  WrittenByView,
} from "./views.tsx"

const isLoaded = (status: Query.Status): boolean => status === "loaded"

const isPending = (status: Query.Status): boolean => status !== "loaded"

const CompanyLinks = View.taking(
  CompanyParams.fields,
  Effect.fnUntraced(function* (now) {
    const router = yield* Router.Router

    return {
      engineering: router.link(departmentPath, { company: now.company, department: "eng" }),
    }
  }),
)(CompanyLinksView)

const DepartmentLinks = View.taking(
  DepartmentParams.fields,
  Effect.fnUntraced(function* (now) {
    const router = yield* Router.Router

    return {
      coreTeam: router.link(teamPath, {
        company: now.company,
        department: now.department,
        team: "core",
      }),
    }
  }),
)(DepartmentLinksView)

const TeamLinks = View.taking(
  TeamParams.fields,
  Effect.fnUntraced(function* (now) {
    const router = yield* Router.Router

    return {
      ada: router.link(memberPath, {
        company: now.company,
        department: now.department,
        team: now.team,
        member: "ada",
      }),
    }
  }),
)(TeamLinksView)

const MemberLinks = View.taking(
  MemberParams.fields,
  Effect.fnUntraced(function* (now) {
    const router = yield* Router.Router

    return {
      onboarding: router.link(documentPath, {
        company: now.company,
        department: now.department,
        team: now.team,
        member: now.member,
        doc: "onboarding",
      }),
      travel: router.link(documentPath, {
        company: now.company,
        department: now.department,
        team: now.team,
        member: now.member,
        doc: "travel",
      }),
    }
  }),
)(MemberLinksView)

const DocumentSegment = View.taking(
  { params: Props.Reactive(DocumentParams) },
  Effect.fnUntraced(function* ({ params }) {
    const doc = yield* DocumentQuery.ask(Reactive.map(params, (now) => now.doc))
    const author = yield* AuthorQuery.ask(
      Reactive.map(doc.value, (found) => Option.fromNullishOr(found?.authorId)),
    )

    return {
      title: yield* pipe(
        Reactive.map(doc.status, isLoaded),
        Reactive.when(HeadingView, {
          text: Reactive.map(doc.value, (found) => found?.title ?? ""),
        }),
      ),
      loading: yield* pipe(Reactive.map(doc.status, isPending), Reactive.when(LoadingView, {})),
      written: yield* pipe(
        Reactive.map(author.status, isLoaded),
        Reactive.when(WrittenByView, {
          name: Reactive.map(author.value, (found) => found?.name ?? ""),
        }),
      ),
      authorLoading: yield* pipe(
        Reactive.map(author.status, isPending),
        Reactive.when(AuthorLoadingView, {}),
      ),
    }
  }),
)(DocumentRegionView)

const MemberSegment = View.taking(
  { params: Props.Reactive(MemberParams) },
  Effect.fnUntraced(function* ({ params }) {
    const member = yield* MemberQuery.ask(Reactive.map(params, (now) => now.member))

    return {
      label: "Member",
      title: yield* pipe(
        Reactive.map(member.status, isLoaded),
        Reactive.when(HeadingView, {
          text: Reactive.map(member.value, (found) => found?.name ?? ""),
        }),
      ),
      loading: yield* pipe(
        Reactive.map(member.status, isPending),
        Reactive.when(LoadingView, {}),
      ),
      links: yield* Router.outlet({
        routes: [Router.on(memberRoute, MemberLinks)],
        otherwise: NothingView,
      }),
      inner: yield* Router.outlet({
        routes: [
          Router.live(documentRoute, DocumentSegment),
          Router.on(memberPath, NothingView),
        ],
        otherwise: NotFoundView,
      }),
    }
  }),
)(RegionView)

const TeamSegment = View.taking(
  { params: Props.Reactive(TeamParams) },
  Effect.fnUntraced(function* ({ params }) {
    const team = yield* TeamQuery.ask(Reactive.map(params, (now) => now.team))

    return {
      label: "Team",
      title: yield* pipe(
        Reactive.map(team.status, isLoaded),
        Reactive.when(HeadingView, {
          text: Reactive.map(team.value, (found) => found?.name ?? ""),
        }),
      ),
      loading: yield* pipe(Reactive.map(team.status, isPending), Reactive.when(LoadingView, {})),
      links: yield* Router.outlet({
        routes: [Router.on(teamRoute, TeamLinks)],
        otherwise: NothingView,
      }),
      inner: yield* Router.outlet({
        routes: [Router.live(memberRoute, MemberSegment), Router.on(teamPath, NothingView)],
        otherwise: NotFoundView,
      }),
    }
  }),
)(RegionView)

const DepartmentSegment = View.taking(
  { params: Props.Reactive(DepartmentParams) },
  Effect.fnUntraced(function* ({ params }) {
    const department = yield* DepartmentQuery.ask(Reactive.map(params, (now) => now.department))

    return {
      label: "Department",
      title: yield* pipe(
        Reactive.map(department.status, isLoaded),
        Reactive.when(HeadingView, {
          text: Reactive.map(department.value, (found) => found?.name ?? ""),
        }),
      ),
      loading: yield* pipe(
        Reactive.map(department.status, isPending),
        Reactive.when(LoadingView, {}),
      ),
      links: yield* Router.outlet({
        routes: [Router.on(departmentRoute, DepartmentLinks)],
        otherwise: NothingView,
      }),
      inner: yield* Router.outlet({
        routes: [
          Router.live(teamRoute, TeamSegment),
          Router.on(departmentPath, NothingView),
        ],
        otherwise: NotFoundView,
      }),
    }
  }),
)(RegionView)

export const CompanySegment = View.taking(
  { params: Props.Reactive(CompanyParams) },
  Effect.fnUntraced(function* ({ params }) {
    const company = yield* CompanyQuery.ask(Reactive.map(params, (now) => now.company))

    return {
      label: "Company",
      title: yield* pipe(
        Reactive.map(company.status, isLoaded),
        Reactive.when(HeadingView, {
          text: Reactive.map(company.value, (found) => found?.name ?? ""),
        }),
      ),
      loading: yield* pipe(
        Reactive.map(company.status, isPending),
        Reactive.when(LoadingView, {}),
      ),
      links: yield* Router.outlet({
        routes: [Router.on(companyRoute, CompanyLinks)],
        otherwise: NothingView,
      }),
      inner: yield* Router.outlet({
        routes: [
          Router.live(departmentRoute, DepartmentSegment),
          Router.on(companyPath, NothingView),
        ],
        otherwise: NotFoundView,
      }),
    }
  }),
)(RegionView)
