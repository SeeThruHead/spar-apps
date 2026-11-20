import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const RootView = View.make("CalendarRoot", { page: Props.Element }, (props) => (
  <main class="calendar">{props.page}</main>
))

export const RedirectView = View.make("Redirect", { label: Schema.String }, (props) => (
  <p>{props.label}</p>
))

export const NotFoundView = View.make("NotFound", { today: Router.Link }, (props) => (
  <section>
    <h1>Page not found</h1>
    <p>
      <a href={props.today.href} onClick={props.today.onClick}>
        Go to today
      </a>
    </p>
  </section>
))
