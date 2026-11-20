import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const BuildRowView = View.make(
  "BuildRowView",
  {
    id: Props.Reactive(Schema.String),
    project: Props.Reactive(Schema.String),
    status: Props.Reactive(Schema.String),
  },
  (props) => (
    <tr>
      <td>{props.id}</td>
      <td>{props.project}</td>
      <td>{props.status}</td>
    </tr>
  ),
)

export const ResultsView = View.make(
  "ResultsView",
  {
    rows: Props.Element,
    running: Props.Reactive(Schema.Finite),
  },
  (props) => (
    <section>
      <table aria-label="Builds">
        <thead>
          <tr>
            <th scope="col">Build</th>
            <th scope="col">Project</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>{props.rows}</tbody>
      </table>
      <p>
        Running builds: <span role="status" aria-label="Running builds">{props.running}</span>
      </p>
    </section>
  ),
)

export const BuildsPageView = View.make(
  "BuildsPageView",
  {
    builds: Router.Link,
    about: Router.Link,
    calls: Props.Reactive(Schema.Finite),
    loading: Props.Reactive(Schema.String),
    table: Props.Element,
  },
  (props) => (
    <div class="site">
      <nav aria-label="Main">
        <a href={props.builds.href} onClick={props.builds.onClick} aria-current="page">
          Builds
        </a>{" "}
        <a href={props.about.href} onClick={props.about.onClick}>
          About
        </a>
      </nav>
      <main>
        <h1>Builds</h1>
        <p>{props.loading}</p>
        {props.table}
      </main>
      <footer>
        Server calls: <span role="status" aria-label="Server calls">{props.calls}</span>
      </footer>
    </div>
  ),
)

export const AboutPageView = View.make(
  "AboutPageView",
  {
    builds: Router.Link,
    about: Router.Link,
    calls: Props.Reactive(Schema.Finite),
  },
  (props) => (
    <div class="site">
      <nav aria-label="Main">
        <a href={props.builds.href} onClick={props.builds.onClick}>
          Builds
        </a>{" "}
        <a href={props.about.href} onClick={props.about.onClick} aria-current="page">
          About
        </a>
      </nav>
      <main>
        <h1>About</h1>
        <p>This site shows the status of running builds.</p>
      </main>
      <footer>
        Server calls: <span role="status" aria-label="Server calls">{props.calls}</span>
      </footer>
    </div>
  ),
)

export const MissingView = View.make("MissingView", {}, () => <p>Page not found.</p>)

export const RootView = View.make("RootView", { page: Props.Element }, (props) => (
  <div>{props.page}</div>
))
