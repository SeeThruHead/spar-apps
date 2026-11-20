import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const ShellView = View.make(
  "ShellView",
  {
    home: Router.Link,
    count: Props.Reactive(Schema.Finite),
    page: Props.Element,
  },
  (props) => (
    <div>
      <header>
        <a href={props.home.href} onClick={props.home.onClick}>
          Shop
        </a>
        <p role="status" aria-label="Basket count">
          {props.count}
        </p>
      </header>
      <main>{props.page}</main>
    </div>
  ),
)

export const MissingPageView = View.make("MissingPageView", {}, () => <h1>Page not found</h1>)
