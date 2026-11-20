import { Schema } from "effect"
import { Router, View } from "spar"

export const BreadcrumbView = View.make(
  "BreadcrumbView",
  { link: Router.Link, crumb: Schema.String },
  (props) => (
    <nav aria-label="Breadcrumb">
      <a href={props.link.href} onClick={props.link.onClick}>
        Issues
      </a>{" "}
      <span>{props.crumb}</span>
    </nav>
  ),
)
