import { Effect, Schema } from "effect"
import { Router, compose, withEffectProps, withProps } from "spar"
import { companyLeaf, departmentLeaf, docLeaf, memberLeaf, teamLeaf } from "./routes.ts"

export const CompanyCrumbs = compose(
  withProps({ company: Schema.String }),
  withEffectProps(
    Effect.fnUntraced(function* (props: { readonly company: string }) {
      const router = yield* Router.Router
      return { companyLink: router.link(companyLeaf, { company: props.company }) }
    }),
  ),
)((props) => (
  <nav aria-label="Breadcrumbs">
    <ol>
      <li>
        <a href={props.companyLink.href} onClick={props.companyLink.onClick}>
          {props.company}
        </a>
      </li>
    </ol>
  </nav>
))

export const DepartmentCrumbs = compose(
  withProps({ company: Schema.String, department: Schema.String }),
  withEffectProps(
    Effect.fnUntraced(function* (props: { readonly company: string; readonly department: string }) {
      const router = yield* Router.Router
      return {
        companyLink: router.link(companyLeaf, { company: props.company }),
        departmentLink: router.link(departmentLeaf, {
          company: props.company,
          department: props.department,
        }),
      }
    }),
  ),
)((props) => (
  <nav aria-label="Breadcrumbs">
    <ol>
      <li>
        <a href={props.companyLink.href} onClick={props.companyLink.onClick}>
          {props.company}
        </a>
      </li>
      <li>
        <a href={props.departmentLink.href} onClick={props.departmentLink.onClick}>
          {props.department}
        </a>
      </li>
    </ol>
  </nav>
))

export const TeamCrumbs = compose(
  withProps({ company: Schema.String, department: Schema.String, team: Schema.String }),
  withEffectProps(
    Effect.fnUntraced(function* (props: {
      readonly company: string
      readonly department: string
      readonly team: string
    }) {
      const router = yield* Router.Router
      return {
        companyLink: router.link(companyLeaf, { company: props.company }),
        departmentLink: router.link(departmentLeaf, {
          company: props.company,
          department: props.department,
        }),
        teamLink: router.link(teamLeaf, {
          company: props.company,
          department: props.department,
          team: props.team,
        }),
      }
    }),
  ),
)((props) => (
  <nav aria-label="Breadcrumbs">
    <ol>
      <li>
        <a href={props.companyLink.href} onClick={props.companyLink.onClick}>
          {props.company}
        </a>
      </li>
      <li>
        <a href={props.departmentLink.href} onClick={props.departmentLink.onClick}>
          {props.department}
        </a>
      </li>
      <li>
        <a href={props.teamLink.href} onClick={props.teamLink.onClick}>
          {props.team}
        </a>
      </li>
    </ol>
  </nav>
))

export const MemberCrumbs = compose(
  withProps({
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
  }),
  withEffectProps(
    Effect.fnUntraced(function* (props: {
      readonly company: string
      readonly department: string
      readonly team: string
      readonly member: string
    }) {
      const router = yield* Router.Router
      return {
        companyLink: router.link(companyLeaf, { company: props.company }),
        departmentLink: router.link(departmentLeaf, {
          company: props.company,
          department: props.department,
        }),
        teamLink: router.link(teamLeaf, {
          company: props.company,
          department: props.department,
          team: props.team,
        }),
        memberLink: router.link(memberLeaf, {
          company: props.company,
          department: props.department,
          team: props.team,
          member: props.member,
        }),
      }
    }),
  ),
)((props) => (
  <nav aria-label="Breadcrumbs">
    <ol>
      <li>
        <a href={props.companyLink.href} onClick={props.companyLink.onClick}>
          {props.company}
        </a>
      </li>
      <li>
        <a href={props.departmentLink.href} onClick={props.departmentLink.onClick}>
          {props.department}
        </a>
      </li>
      <li>
        <a href={props.teamLink.href} onClick={props.teamLink.onClick}>
          {props.team}
        </a>
      </li>
      <li>
        <a href={props.memberLink.href} onClick={props.memberLink.onClick}>
          {props.member}
        </a>
      </li>
    </ol>
  </nav>
))

export const DocumentCrumbs = compose(
  withProps({
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
    doc: Schema.String,
  }),
  withEffectProps(
    Effect.fnUntraced(function* (props: {
      readonly company: string
      readonly department: string
      readonly team: string
      readonly member: string
      readonly doc: string
    }) {
      const router = yield* Router.Router
      return {
        companyLink: router.link(companyLeaf, { company: props.company }),
        departmentLink: router.link(departmentLeaf, {
          company: props.company,
          department: props.department,
        }),
        teamLink: router.link(teamLeaf, {
          company: props.company,
          department: props.department,
          team: props.team,
        }),
        memberLink: router.link(memberLeaf, {
          company: props.company,
          department: props.department,
          team: props.team,
          member: props.member,
        }),
        docLink: router.link(docLeaf, {
          company: props.company,
          department: props.department,
          team: props.team,
          member: props.member,
          doc: props.doc,
        }),
      }
    }),
  ),
)((props) => (
  <nav aria-label="Breadcrumbs">
    <ol>
      <li>
        <a href={props.companyLink.href} onClick={props.companyLink.onClick}>
          {props.company}
        </a>
      </li>
      <li>
        <a href={props.departmentLink.href} onClick={props.departmentLink.onClick}>
          {props.department}
        </a>
      </li>
      <li>
        <a href={props.teamLink.href} onClick={props.teamLink.onClick}>
          {props.team}
        </a>
      </li>
      <li>
        <a href={props.memberLink.href} onClick={props.memberLink.onClick}>
          {props.member}
        </a>
      </li>
      <li>
        <a href={props.docLink.href} onClick={props.docLink.onClick}>
          {props.doc}
        </a>
      </li>
    </ol>
  </nav>
))
