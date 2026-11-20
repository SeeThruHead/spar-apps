import { Schema } from "effect"
import { Props, View } from "spar"

export const LoadingView = View.make("LoadingView", {}, () => <p>Loading…</p>)

export const DetailsView = View.make(
  "DetailsView",
  {
    name: Props.Reactive(Schema.String),
    emailLine: Props.Reactive(Schema.String),
    teamLine: Props.Reactive(Schema.String),
    officeLine: Props.Reactive(Schema.String),
  },
  (props) => (
    <div>
      <h2>{props.name}</h2>
      <p>{props.emailLine}</p>
      <p>{props.teamLine}</p>
      <p>{props.officeLine}</p>
    </div>
  ),
)

export const CardView = View.make(
  "CardView",
  {
    label: Props.Reactive(Schema.String),
    loading: Props.Element,
    details: Props.Element,
  },
  (props) => (
    <section class="card" role="dialog" aria-label={props.label}>
      {props.loading}
      {props.details}
    </section>
  ),
)
