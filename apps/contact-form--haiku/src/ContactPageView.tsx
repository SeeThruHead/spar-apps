import { Schema } from "effect"
import { Props, View } from "spar"

export const PageView = View.make(
  "ContactPageView",
  {
    form: Props.Element,
    thanks: Props.Element,
  },
  (props) => (
    <main>
      <h1>Contact us</h1>
      {props.form}
      {props.thanks}
    </main>
  ),
)

export const ThankYouView = View.make(
  "ThankYouView",
  {
    reference: Props.Reactive(Schema.String),
    onAgain: Props.Action,
  },
  (props) => (
    <div>
      <h2>Thank you</h2>
      <p>Your reference number is {props.reference}.</p>
      <button onClick={props.onAgain}>Send another message</button>
    </div>
  ),
)
