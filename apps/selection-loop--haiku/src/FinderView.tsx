import { Schema } from "effect"
import { Props, View } from "spar"

export const FinderView = View.make(
  "FinderView",
  {
    served: Props.Reactive(Schema.String),
    stores: Props.Element,
    none: Props.Element,
    chosen: Props.Element,
  },
  (props) => (
    <main>
      <h1>Store finder</h1>
      <div role="status" aria-label="Server calls">
        {props.served}
      </div>
      <ul aria-label="Stores">{props.stores}</ul>
      <section role="region" aria-label="Selected store">
        <h2>Selected store</h2>
        {props.none}
        {props.chosen}
      </section>
    </main>
  ),
)

export const StoreRowView = View.make(
  "StoreRowView",
  {
    name: Schema.String,
    pressed: Props.Reactive(Schema.Literals(["true", "false"])),
    onChoose: Props.Action,
  },
  (props) => (
    <li>
      <button type="button" aria-pressed={props.pressed} onClick={props.onChoose}>
        {props.name}
      </button>
    </li>
  ),
)

export const NoSelectionView = View.make("NoSelectionView", {}, () => <p>No store selected</p>)

export const LoadingView = View.make("LoadingView", {}, () => <p>Loading...</p>)

export const DetailLinesView = View.make(
  "DetailLinesView",
  {
    address: Props.Reactive(Schema.String),
    hours: Props.Reactive(Schema.String),
    phone: Props.Reactive(Schema.String),
  },
  (props) => (
    <div>
      <p>Address: {props.address}</p>
      <p>Hours: {props.hours}</p>
      <p>Phone: {props.phone}</p>
    </div>
  ),
)

export const ChosenView = View.make(
  "ChosenView",
  {
    name: Props.Reactive(Schema.String),
    loading: Props.Element,
    details: Props.Element,
  },
  (props) => (
    <div>
      <h3>{props.name}</h3>
      {props.loading}
      {props.details}
    </div>
  ),
)
