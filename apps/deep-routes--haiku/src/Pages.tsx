import { Effect, Schema } from "effect"
import { Reactive, Router, Show, View, compose, withProps, withStore } from "spar"
import { CompanyRegion } from "./Regions.tsx"
import {
  Address,
  companyRoute,
  departmentRoute,
  documentRoute,
  home,
  memberRoute,
  teamRoute,
} from "./routes.ts"

const Handbook = compose(
  withProps({ address: Address }),
  Effect.fnUntraced(function* (props) {
    const router = yield* Router.Router
    const at = props.address

    return {
      company: yield* View.child(CompanyRegion, { address: at }),
      crumbCompany: router.link(companyRoute, { company: at.company }),
      crumbDepartment: router.link(departmentRoute, {
        company: at.company,
        department: at.department,
      }),
      crumbTeam: router.link(teamRoute, {
        company: at.company,
        department: at.department,
        team: at.team,
      }),
      crumbMember: router.link(memberRoute, {
        company: at.company,
        department: at.department,
        team: at.team,
        member: at.member,
      }),
      crumbDocument: router.link(documentRoute, { ...at }),
      hasDepartment: Reactive.succeed(at.department !== ""),
      hasTeam: Reactive.succeed(at.team !== ""),
      hasMember: Reactive.succeed(at.member !== ""),
      hasDocument: Reactive.succeed(at.doc !== ""),
    }
  }),
)((props) => (
  <div>
    <nav aria-label="Breadcrumbs">
      <ol>
        <li>
          <a href={props.crumbCompany.href} onClick={props.crumbCompany.onClick}>
            {props.address.company}
          </a>
        </li>
        <Show when={props.hasDepartment}>
          <li>
            <a href={props.crumbDepartment.href} onClick={props.crumbDepartment.onClick}>
              {props.address.department}
            </a>
          </li>
        </Show>
        <Show when={props.hasTeam}>
          <li>
            <a href={props.crumbTeam.href} onClick={props.crumbTeam.onClick}>
              {props.address.team}
            </a>
          </li>
        </Show>
        <Show when={props.hasMember}>
          <li>
            <a href={props.crumbMember.href} onClick={props.crumbMember.onClick}>
              {props.address.member}
            </a>
          </li>
        </Show>
        <Show when={props.hasDocument}>
          <li>
            <a href={props.crumbDocument.href} onClick={props.crumbDocument.onClick}>
              {props.address.doc}
            </a>
          </li>
        </Show>
      </ol>
    </nav>
    {props.company}
  </div>
))

const mount = (address: Address) =>
  Effect.map(View.child(Handbook, { address }), (page) => ({ page }))

const CompanyPage = compose(withProps({ company: Schema.String }), (props) =>
  mount({ company: props.company, department: "", team: "", member: "", doc: "" }),
)((props) => <main>{props.page}</main>)

const DepartmentPage = compose(
  withProps({ company: Schema.String, department: Schema.String }),
  (props) =>
    mount({
      company: props.company,
      department: props.department,
      team: "",
      member: "",
      doc: "",
    }),
)((props) => <main>{props.page}</main>)

const TeamPage = compose(
  withProps({ company: Schema.String, department: Schema.String, team: Schema.String }),
  (props) =>
    mount({
      company: props.company,
      department: props.department,
      team: props.team,
      member: "",
      doc: "",
    }),
)((props) => <main>{props.page}</main>)

const MemberPage = compose(
  withProps({
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
  }),
  (props) =>
    mount({
      company: props.company,
      department: props.department,
      team: props.team,
      member: props.member,
      doc: "",
    }),
)((props) => <main>{props.page}</main>)

const DocumentPage = compose(
  withProps({
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
    doc: Schema.String,
  }),
  (props) =>
    mount({
      company: props.company,
      department: props.department,
      team: props.team,
      member: props.member,
      doc: props.doc,
    }),
)((props) => <main>{props.page}</main>)

const HomePage = compose(
  withStore(Router.Router, (router) => ({
    acme: router.link(companyRoute, { company: "acme" }),
  })),
)((props) => (
  <main>
    <h1>Handbook</h1>
    <a href={props.acme.href} onClick={props.acme.onClick}>
      Acme
    </a>
  </main>
))

const NotFound = View.make("NotFound", {}, () => (
  <main>
    <h1>Not found</h1>
  </main>
))

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [
        Router.on(home, HomePage),
        Router.on(companyRoute, CompanyPage),
        Router.on(departmentRoute, DepartmentPage),
        Router.on(teamRoute, TeamPage),
        Router.on(memberRoute, MemberPage),
        Router.on(documentRoute, DocumentPage),
      ],
      otherwise: NotFound,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <div class="handbook">{props.page}</div>)
