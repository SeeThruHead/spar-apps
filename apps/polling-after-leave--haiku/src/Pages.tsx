import { Schema } from "effect"
import { Props, View } from "spar"

export const FrameView = View.make(
  "FrameView",
  {
    buildsHref: Schema.String,
    buildsClick: Props.Handler("click"),
    buildsCurrent: Schema.UndefinedOr(Schema.Literal("page")),
    aboutHref: Schema.String,
    aboutClick: Props.Handler("click"),
    aboutCurrent: Schema.UndefinedOr(Schema.Literal("page")),
    calls: Props.Reactive(Schema.Int),
    content: Props.Element,
  },
  (props) => (
    <div>
      <nav aria-label="Main">
        <a href={props.buildsHref} onClick={props.buildsClick} aria-current={props.buildsCurrent}>
          Builds
        </a>{" "}
        <a href={props.aboutHref} onClick={props.aboutClick} aria-current={props.aboutCurrent}>
          About
        </a>
      </nav>
      <main>{props.content}</main>
      <footer>
        <p role="status" aria-label="Server calls">
          {props.calls}
        </p>
      </footer>
    </div>
  ),
)

export const RootView = View.make(
  "RootView",
  {
    page: Props.Element,
  },
  (props) => <div>{props.page}</div>,
)

export const AboutView = View.make("AboutView", {}, () => (
  <section>
    <h1>About</h1>
    <p>This site shows the status of running builds.</p>
  </section>
))

export const MissingView = View.make("MissingView", {}, () => (
  <section>
    <h1>Not found</h1>
  </section>
))
