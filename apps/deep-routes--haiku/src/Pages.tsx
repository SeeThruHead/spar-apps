import { Effect, Schema } from "effect"
import { Router, compose, withEffectProps, withProps } from "spar"
import {
  CompanyLevel,
  DepartmentLevel,
  DocumentLevel,
  MemberLevel,
  TeamLevel,
} from "./Levels.tsx"
import {
  companyRoute,
  departmentRoute,
  docRoute,
  memberRoute,
  teamRoute,
} from "./routes.ts"

const withHomeLink = () =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    acme: router.link(companyRoute, { company: "acme" }),
  }))

export const HomePage = compose(withHomeLink)((props) => (
  <div>
    <h1>Handbook</h1>
    <p>
      <a href={props.acme.href} onClick={props.acme.onClick}>
        Acme
      </a>
    </p>
  </div>
))

const withCompanyCrumbs = (props: { readonly company: string }) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    crumbCompany: router.link(companyRoute, { company: props.company }),
  }))

export const CompanyPage = compose(
  withProps({ company: Schema.String }),
  withEffectProps(withCompanyCrumbs),
)((props) => (
  <div>
    <nav aria-label="Breadcrumbs">
      <ol>
        <li>
          <a href={props.crumbCompany.href} onClick={props.crumbCompany.onClick}>
            {props.company}
          </a>
        </li>
      </ol>
    </nav>
    <section role="region" aria-label="Company">
      <CompanyLevel company={props.company} />
    </section>
  </div>
))

const withDepartmentCrumbs = (props: { readonly company: string; readonly department: string }) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    crumbCompany: router.link(companyRoute, { company: props.company }),
    crumbDepartment: router.link(departmentRoute, {
      company: props.company,
      department: props.department,
    }),
  }))

export const DepartmentPage = compose(
  withProps({ company: Schema.String, department: Schema.String }),
  withEffectProps(withDepartmentCrumbs),
)((props) => (
  <div>
    <nav aria-label="Breadcrumbs">
      <ol>
        <li>
          <a href={props.crumbCompany.href} onClick={props.crumbCompany.onClick}>
            {props.company}
          </a>
        </li>
        <li>
          <a href={props.crumbDepartment.href} onClick={props.crumbDepartment.onClick}>
            {props.department}
          </a>
        </li>
      </ol>
    </nav>
    <section role="region" aria-label="Company">
      <CompanyLevel company={props.company} />
      <section role="region" aria-label="Department">
        <DepartmentLevel company={props.company} department={props.department} />
      </section>
    </section>
  </div>
))

const withTeamCrumbs = (props: {
  readonly company: string
  readonly department: string
  readonly team: string
}) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    crumbCompany: router.link(companyRoute, { company: props.company }),
    crumbDepartment: router.link(departmentRoute, {
      company: props.company,
      department: props.department,
    }),
    crumbTeam: router.link(teamRoute, {
      company: props.company,
      department: props.department,
      team: props.team,
    }),
  }))

export const TeamPage = compose(
  withProps({ company: Schema.String, department: Schema.String, team: Schema.String }),
  withEffectProps(withTeamCrumbs),
)((props) => (
  <div>
    <nav aria-label="Breadcrumbs">
      <ol>
        <li>
          <a href={props.crumbCompany.href} onClick={props.crumbCompany.onClick}>
            {props.company}
          </a>
        </li>
        <li>
          <a href={props.crumbDepartment.href} onClick={props.crumbDepartment.onClick}>
            {props.department}
          </a>
        </li>
        <li>
          <a href={props.crumbTeam.href} onClick={props.crumbTeam.onClick}>
            {props.team}
          </a>
        </li>
      </ol>
    </nav>
    <section role="region" aria-label="Company">
      <CompanyLevel company={props.company} />
      <section role="region" aria-label="Department">
        <DepartmentLevel company={props.company} department={props.department} />
        <section role="region" aria-label="Team">
          <TeamLevel company={props.company} department={props.department} team={props.team} />
        </section>
      </section>
    </section>
  </div>
))

const withMemberCrumbs = (props: {
  readonly company: string
  readonly department: string
  readonly team: string
  readonly member: string
}) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    crumbCompany: router.link(companyRoute, { company: props.company }),
    crumbDepartment: router.link(departmentRoute, {
      company: props.company,
      department: props.department,
    }),
    crumbTeam: router.link(teamRoute, {
      company: props.company,
      department: props.department,
      team: props.team,
    }),
    crumbMember: router.link(memberRoute, {
      company: props.company,
      department: props.department,
      team: props.team,
      member: props.member,
    }),
  }))

export const MemberPage = compose(
  withProps({
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
  }),
  withEffectProps(withMemberCrumbs),
)((props) => (
  <div>
    <nav aria-label="Breadcrumbs">
      <ol>
        <li>
          <a href={props.crumbCompany.href} onClick={props.crumbCompany.onClick}>
            {props.company}
          </a>
        </li>
        <li>
          <a href={props.crumbDepartment.href} onClick={props.crumbDepartment.onClick}>
            {props.department}
          </a>
        </li>
        <li>
          <a href={props.crumbTeam.href} onClick={props.crumbTeam.onClick}>
            {props.team}
          </a>
        </li>
        <li>
          <a href={props.crumbMember.href} onClick={props.crumbMember.onClick}>
            {props.member}
          </a>
        </li>
      </ol>
    </nav>
    <section role="region" aria-label="Company">
      <CompanyLevel company={props.company} />
      <section role="region" aria-label="Department">
        <DepartmentLevel company={props.company} department={props.department} />
        <section role="region" aria-label="Team">
          <TeamLevel company={props.company} department={props.department} team={props.team} />
          <section role="region" aria-label="Member">
            <MemberLevel
              company={props.company}
              department={props.department}
              team={props.team}
              member={props.member}
            />
          </section>
        </section>
      </section>
    </section>
  </div>
))

const withDocumentCrumbs = (props: {
  readonly company: string
  readonly department: string
  readonly team: string
  readonly member: string
  readonly doc: string
}) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    crumbCompany: router.link(companyRoute, { company: props.company }),
    crumbDepartment: router.link(departmentRoute, {
      company: props.company,
      department: props.department,
    }),
    crumbTeam: router.link(teamRoute, {
      company: props.company,
      department: props.department,
      team: props.team,
    }),
    crumbMember: router.link(memberRoute, {
      company: props.company,
      department: props.department,
      team: props.team,
      member: props.member,
    }),
    crumbDocument: router.link(docRoute, {
      company: props.company,
      department: props.department,
      team: props.team,
      member: props.member,
      doc: props.doc,
    }),
  }))

export const DocumentPage = compose(
  withProps({
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
    doc: Schema.String,
  }),
  withEffectProps(withDocumentCrumbs),
)((props) => (
  <div>
    <nav aria-label="Breadcrumbs">
      <ol>
        <li>
          <a href={props.crumbCompany.href} onClick={props.crumbCompany.onClick}>
            {props.company}
          </a>
        </li>
        <li>
          <a href={props.crumbDepartment.href} onClick={props.crumbDepartment.onClick}>
            {props.department}
          </a>
        </li>
        <li>
          <a href={props.crumbTeam.href} onClick={props.crumbTeam.onClick}>
            {props.team}
          </a>
        </li>
        <li>
          <a href={props.crumbMember.href} onClick={props.crumbMember.onClick}>
            {props.member}
          </a>
        </li>
        <li>
          <a href={props.crumbDocument.href} onClick={props.crumbDocument.onClick}>
            {props.doc}
          </a>
        </li>
      </ol>
    </nav>
    <section role="region" aria-label="Company">
      <CompanyLevel company={props.company} />
      <section role="region" aria-label="Department">
        <DepartmentLevel company={props.company} department={props.department} />
        <section role="region" aria-label="Team">
          <TeamLevel company={props.company} department={props.department} team={props.team} />
          <section role="region" aria-label="Member">
            <MemberLevel
              company={props.company}
              department={props.department}
              team={props.team}
              member={props.member}
            />
            <section role="region" aria-label="Document">
              <DocumentLevel doc={props.doc} />
            </section>
          </section>
        </section>
      </section>
    </section>
  </div>
))
