import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const ShellView = View.make(
  "ShellView",
  { home: Router.Link, web: Router.Link, api: Router.Link, page: Props.Element },
  (props) => (
    <div class="shell">
      <header role="banner">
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
  ),
)

export const HomeView = View.make("HomeView", {}, () => (
  <section>
    <h1>Projects</h1>
    <p>Choose a project.</p>
  </section>
))

export const NotFoundView = View.make("NotFoundView", {}, () => (
  <section>
    <h1>Page not found</h1>
  </section>
))

export const BlankView = View.make("BlankView", {}, () => <span />)

export const ProjectLayoutView = View.make(
  "ProjectLayoutView",
  { name: Props.Reactive(Schema.String), body: Props.Element },
  (props) => (
    <section>
      <h1>{props.name}</h1>
      {props.body}
    </section>
  ),
)

export const ProjectBodyView = View.make("ProjectBodyView", { page: Props.Element }, (props) => (
  <div class="project-body">{props.page}</div>
))
