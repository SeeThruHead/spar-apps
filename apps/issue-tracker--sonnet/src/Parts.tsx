import { Effect, Schema } from "effect"
import { Props, Router, compose, withProps } from "spar"
import { projectName } from "./domain.ts"
import { issueRoute, listRoute } from "./routes.ts"

const withIssueLink = (props: { readonly project: string; readonly id: string }) =>
  Effect.gen(function* () {
    const router = yield* Router.Router

    return { link: router.link(issueRoute, { project: props.project, id: props.id }) }
  })

const withIssuesLink = (props: { readonly project: string }) =>
  Effect.gen(function* () {
    const router = yield* Router.Router

    return { link: router.link(listRoute, { project: props.project }) }
  })

const withHeading = (props: { readonly project: string }) =>
  Effect.succeed({ heading: projectName(props.project) ?? "Project not found" })

export const IssueLink = compose(
  withProps({
    project: Schema.String,
    id: Schema.String,
    title: Props.Reactive(Schema.String),
  }),
  withIssueLink,
)((props) => (
  <a href={props.link.href} onClick={props.link.onClick}>
    {props.title}
  </a>
))

export const Breadcrumb = compose(
  withProps({ project: Schema.String, suffix: Schema.String }),
  withIssuesLink,
)((props) => (
  <nav aria-label="Breadcrumb">
    <a href={props.link.href} onClick={props.link.onClick}>
      Issues
    </a>{" "}
    <span>{props.suffix}</span>
  </nav>
))

export const ProjectHeading = compose(
  withProps({ project: Schema.String }),
  withHeading,
)((props) => <h1>{props.heading}</h1>)
