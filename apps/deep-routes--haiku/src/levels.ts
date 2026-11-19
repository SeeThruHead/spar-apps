import { Effect, Option, Schema, pipe } from "effect"
import { Props, Reactive, Router, View } from "spar"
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
  DocParams,
  MemberParams,
  TeamParams,
  companyPage,
  departmentLayer,
  departmentPage,
  docPage,
  memberLayer,
  memberPage,
  teamLayer,
  teamPage,
} from "./routes.ts"
import { NotFoundPage } from "./pages.ts"
import {
  BylineView,
  DocumentRegionView,
  HeadingView,
  MemberRegionView,
  QuietView,
  RegionView,
  StatusView,
} from "./views.tsx"

const Heading = View.taking({ text: Props.Reactive(Schema.String) }, ({ text }) =>
  Effect.succeed({ text }),
)(HeadingView)

const Status = View.taking({ text: Schema.String }, ({ text }) => Effect.succeed({ text }))(
  StatusView,
)

const Byline = View.taking({ text: Props.Reactive(Schema.String) }, ({ text }) =>
  Effect.succeed({ text }),
)(BylineView)

const QuietCompany = View.taking({ company: Schema.String }, () => Effect.succeed({}))(QuietView)

const QuietDepartment = View.taking(
  { company: Schema.String, department: Schema.String },
  () => Effect.succeed({}),
)(QuietView)

const QuietTeam = View.taking(
  { company: Schema.String, department: Schema.String, team: Schema.String },
  () => Effect.succeed({}),
)(QuietView)

const QuietMember = View.taking(
  {
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
  },
  () => Effect.succeed({}),
)(QuietView)

export const CompanyLevel = View.taking(
  { params: Props.Reactive(CompanyParams) },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const here = yield* params.get
    const company = yield* CompanyQuery.ask(Reactive.map(params, (now) => now.company))
    const loaded = Reactive.map(company.status, (now) => now === "loaded")

    return {
      label: "Company",
      heading: yield* pipe(
        loaded,
        Reactive.when(Heading, {
          text: Reactive.map(company.value, (found) => found?.name ?? ""),
        }),
      ),
      loading: yield* pipe(
        Reactive.map(loaded, (now) => !now),
        Reactive.when(Status, { text: "Loading" }),
      ),
      linkText: "Engineering",
      link: router.link(departmentPage, { company: here.company, department: "eng" }),
      inner: yield* Router.outlet({
        routes: [
          Router.live(departmentLayer, DepartmentLevel),
          Router.on(companyPage, QuietCompany),
        ],
        otherwise: NotFoundPage,
      }),
    }
  }),
)(RegionView)

export const DepartmentLevel = View.taking(
  { params: Props.Reactive(DepartmentParams) },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const here = yield* params.get
    const department = yield* DepartmentQuery.ask(Reactive.map(params, (now) => now.department))
    const loaded = Reactive.map(department.status, (now) => now === "loaded")

    return {
      label: "Department",
      heading: yield* pipe(
        loaded,
        Reactive.when(Heading, {
          text: Reactive.map(department.value, (found) => found?.name ?? ""),
        }),
      ),
      loading: yield* pipe(
        Reactive.map(loaded, (now) => !now),
        Reactive.when(Status, { text: "Loading" }),
      ),
      linkText: "Core team",
      link: router.link(teamPage, {
        company: here.company,
        department: here.department,
        team: "core",
      }),
      inner: yield* Router.outlet({
        routes: [Router.live(teamLayer, TeamLevel), Router.on(departmentPage, QuietDepartment)],
        otherwise: NotFoundPage,
      }),
    }
  }),
)(RegionView)

export const TeamLevel = View.taking(
  { params: Props.Reactive(TeamParams) },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const here = yield* params.get
    const team = yield* TeamQuery.ask(Reactive.map(params, (now) => now.team))
    const loaded = Reactive.map(team.status, (now) => now === "loaded")

    return {
      label: "Team",
      heading: yield* pipe(
        loaded,
        Reactive.when(Heading, {
          text: Reactive.map(team.value, (found) => found?.name ?? ""),
        }),
      ),
      loading: yield* pipe(
        Reactive.map(loaded, (now) => !now),
        Reactive.when(Status, { text: "Loading" }),
      ),
      linkText: "Ada",
      link: router.link(memberPage, {
        company: here.company,
        department: here.department,
        team: here.team,
        member: "ada",
      }),
      inner: yield* Router.outlet({
        routes: [Router.live(memberLayer, MemberLevel), Router.on(teamPage, QuietTeam)],
        otherwise: NotFoundPage,
      }),
    }
  }),
)(RegionView)

export const MemberLevel = View.taking(
  { params: Props.Reactive(MemberParams) },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const here = yield* params.get
    const member = yield* MemberQuery.ask(Reactive.map(params, (now) => now.member))
    const loaded = Reactive.map(member.status, (now) => now === "loaded")

    return {
      label: "Member",
      heading: yield* pipe(
        loaded,
        Reactive.when(Heading, {
          text: Reactive.map(member.value, (found) => found?.name ?? ""),
        }),
      ),
      loading: yield* pipe(
        Reactive.map(loaded, (now) => !now),
        Reactive.when(Status, { text: "Loading" }),
      ),
      onboarding: router.link(docPage, { ...here, doc: "onboarding" }),
      travel: router.link(docPage, { ...here, doc: "travel" }),
      inner: yield* Router.outlet({
        routes: [Router.live(docPage, DocumentLevel), Router.on(memberPage, QuietMember)],
        otherwise: NotFoundPage,
      }),
    }
  }),
)(MemberRegionView)

export const DocumentLevel = View.taking(
  { params: Props.Reactive(DocParams) },
  Effect.fnUntraced(function* ({ params }) {
    const doc = yield* DocumentQuery.ask(Reactive.map(params, (now) => now.doc))
    const author = yield* AuthorQuery.ask(
      Reactive.map(doc.value, (found) => Option.fromNullishOr(found?.authorId)),
    )
    const loaded = Reactive.map(doc.status, (now) => now === "loaded")
    const authorLoaded = Reactive.map(author.status, (now) => now === "loaded")

    return {
      label: "Document",
      heading: yield* pipe(
        loaded,
        Reactive.when(Heading, {
          text: Reactive.map(doc.value, (found) => found?.title ?? ""),
        }),
      ),
      loading: yield* pipe(
        Reactive.map(loaded, (now) => !now),
        Reactive.when(Status, { text: "Loading" }),
      ),
      byline: yield* pipe(
        authorLoaded,
        Reactive.when(Byline, {
          text: Reactive.map(author.value, (found) => `Written by ${found?.name ?? ""}`),
        }),
      ),
      loadingAuthor: yield* pipe(
        Reactive.map(authorLoaded, (now) => !now),
        Reactive.when(Status, { text: "Loading author" }),
      ),
    }
  }),
)(DocumentRegionView)
