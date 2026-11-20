import { Schema } from "effect"
import { Props, View } from "spar"

export const LoadingView = View.make("LoadingView", {}, () => <p>Loading…</p>)

export const DetailsView = View.make(
  "DetailsView",
  {
    name: Props.Reactive(Schema.String),
    email: Props.Reactive(Schema.String),
    team: Props.Reactive(Schema.String),
    office: Props.Reactive(Schema.String),
  },
  (props) => (
    <div>
      <h2>{props.name}</h2>
      <p>{props.email}</p>
      <p>{props.team}</p>
      <p>{props.office}</p>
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
    <div role="dialog" aria-label={props.label} class="card">
      {props.loading}
      {props.details}
    </div>
  ),
)
