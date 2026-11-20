import { Effect, Schema } from "effect"
import { Router, View, compose, withEffect, withProps, withStore } from "spar"
import { IssueListPage } from "./IssueListPage.tsx"
import { IssuePage } from "./IssuePage.tsx"
import { ProjectHeading } from "./Parts.tsx"
import { home, issueRoute, listRoute, projectRoute } from "./routes.ts"

const HomePage = View.make("HomePage", {}, () => (
  <section>
    <h1>Projects</h1>
    <p>Choose a project.</p>
  </section>
))

const MissingPage = View.make("MissingPage", {}, () => (
  <section>
    <h1>Page not found</h1>
  </section>
))

const ProjectRedirect = compose(
  withProps({ project: Schema.String }),
  withEffect((props: { readonly project: string }) =>
    Effect.flatMap(Effect.service(Router.Router), (router) =>
      router.replace(listRoute, { project: props.project }),
    ),
  ),
)((props) => <ProjectHeading project={props.project} />)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [
        Router.on(home, HomePage),
        Router.on(projectRoute, ProjectRedirect),
        Router.on(listRoute, IssueListPage),
        Router.on(issueRoute, IssuePage),
      ],
      otherwise: MissingPage,
    }),
    (page) => ({ page }),
  )

export const Shell = compose(
  withStore(Router.Router, (router) => ({
    home: router.link(home, {}),
    web: router.link(listRoute, { project: "web" }),
    api: router.link(listRoute, { project: "api" }),
  })),
  withPage,
)((props) => (
  <div class="shell">
    <header>
      <a href={props.home.href} onClick={props.home.onClick}>
        Issue tracker
      </a>{" "}
      <span>Signed in as Ada</span>
    </header>
    <nav aria-label="Projects">
      <a href={props.web.href} onClick={props.web.onClick}>
        Web app
      </a>{" "}
      <a href={props.api.href} onClick={props.api.onClick}>
        API
      </a>
    </nav>
    <main>{props.page}</main>
  </div>
))
