import { Schema } from "effect"
import { Props, View } from "spar"

export const StoreRowView = View.make(
  "StoreRowView",
  {
    name: Props.Reactive(Schema.String),
    pressed: Props.Reactive(Schema.Literals(["true", "false"])),
    onSelect: Props.Action,
  },
  (props) => (
    <li>
      <button type="button" aria-pressed={props.pressed} onClick={props.onSelect}>
        {props.name}
      </button>
    </li>
  ),
)

export const NoneView = View.make("NoneView", {}, () => <p>No store selected</p>)

export const LoadingView = View.make("LoadingView", {}, () => <p>Loading...</p>)

export const LinesView = View.make(
  "LinesView",
  {
    address: Props.Reactive(Schema.String),
    hours: Props.Reactive(Schema.String),
    phone: Props.Reactive(Schema.String),
  },
  (props) => (
    <div>
      <p>{props.address}</p>
      <p>{props.hours}</p>
      <p>{props.phone}</p>
    </div>
  ),
)

export const DetailView = View.make(
  "DetailView",
  {
    name: Props.Reactive(Schema.String),
    loading: Props.Element,
    lines: Props.Element,
  },
  (props) => (
    <div>
      <h3>{props.name}</h3>
      {props.loading}
      {props.lines}
    </div>
  ),
)

export const RegionView = View.make(
  "RegionView",
  {
    none: Props.Element,
    detail: Props.Element,
  },
  (props) => (
    <section role="region" aria-labelledby="selected-store-heading">
      <h2 id="selected-store-heading">Selected store</h2>
      {props.none}
      {props.detail}
    </section>
  ),
)

export const PageView = View.make(
  "PageView",
  {
    served: Props.Reactive(Schema.String),
    rows: Props.Element,
    region: Props.Element,
  },
  (props) => (
    <main>
      <h1>Store finder</h1>
      <p role="status" aria-label="Server calls">
        {props.served}
      </p>
      <ul aria-label="Stores">{props.rows}</ul>
      {props.region}
    </main>
  ),
)
