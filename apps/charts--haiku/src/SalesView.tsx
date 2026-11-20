import { Schema } from "effect"
import { Props, View } from "spar"

export const RootView = View.make("RootView", { page: Props.Element }, (props) => (
  <main>{props.page}</main>
))

export const MissingView = View.make("MissingView", {}, () => <p>Page not found</p>)

export const SalesPageView = View.make(
  "SalesPageView",
  {
    region: Props.Reactive(Schema.String),
    from: Props.Reactive(Schema.String),
    to: Props.Reactive(Schema.String),
    onRegion: Props.Callback(Schema.String),
    onFrom: Props.Callback(Schema.String),
    onTo: Props.Callback(Schema.String),
    alert: Props.Element,
    loading: Props.Element,
    ready: Props.Element,
  },
  (props) => (
    <section>
      <h1>Sales</h1>
      <p>
        <select
          aria-label="Region"
          value={props.region}
          onChange={(event) => props.onRegion(event.currentTarget.value)}
        >
          <option value="all">All regions</option>
          <option value="north">North</option>
          <option value="south">South</option>
          <option value="west">West</option>
        </select>{" "}
        <select
          aria-label="From"
          value={props.from}
          onChange={(event) => props.onFrom(event.currentTarget.value)}
        >
          <option value="2026-01">Jan 2026</option>
          <option value="2026-02">Feb 2026</option>
          <option value="2026-03">Mar 2026</option>
          <option value="2026-04">Apr 2026</option>
          <option value="2026-05">May 2026</option>
          <option value="2026-06">Jun 2026</option>
        </select>{" "}
        <select
          aria-label="To"
          value={props.to}
          onChange={(event) => props.onTo(event.currentTarget.value)}
        >
          <option value="2026-01">Jan 2026</option>
          <option value="2026-02">Feb 2026</option>
          <option value="2026-03">Mar 2026</option>
          <option value="2026-04">Apr 2026</option>
          <option value="2026-05">May 2026</option>
          <option value="2026-06">Jun 2026</option>
        </select>
      </p>
      {props.alert}
      {props.loading}
      {props.ready}
    </section>
  ),
)

export const RangeAlertView = View.make("RangeAlertView", {}, () => (
  <p role="alert">The start month is after the end month</p>
))

export const LoadingView = View.make("LoadingView", {}, () => <p>Loading sales…</p>)

export const ReadyView = View.make(
  "ReadyView",
  {
    total: Props.Reactive(Schema.String),
    table: Props.Element,
    bars: Props.Element,
    lines: Props.Element,
  },
  (props) => (
    <div>
      {props.table}
      {props.bars}
      {props.lines}
      <p role="status" aria-label="Total sales">
        {props.total}
      </p>
    </div>
  ),
)

export const TableView = View.make(
  "TableView",
  { headers: Props.Element, rows: Props.Element },
  (props) => (
    <table aria-label="Monthly sales">
      <thead>
        <tr>
          <th scope="col">Month</th>
          {props.headers}
          <th scope="col">Total</th>
        </tr>
      </thead>
      <tbody>{props.rows}</tbody>
    </table>
  ),
)

export const HeaderView = View.make("HeaderView", { name: Props.Reactive(Schema.String) }, (props) => (
  <th scope="col">{props.name}</th>
))

export const RowView = View.make(
  "RowView",
  {
    month: Props.Reactive(Schema.String),
    total: Props.Reactive(Schema.String),
    cells: Props.Element,
  },
  (props) => (
    <tr>
      <th scope="row">{props.month}</th>
      {props.cells}
      <td>{props.total}</td>
    </tr>
  ),
)

export const CellView = View.make("CellView", { sales: Props.Reactive(Schema.Finite) }, (props) => (
  <td>{props.sales}</td>
))

export const BarChartView = View.make(
  "BarChartView",
  { bars: Props.Element, tooltip: Props.Element },
  (props) => (
    <div class="chart">
      <svg role="group" aria-label="Monthly totals" viewBox="0 0 320 170" width="320" height="170">
        {props.bars}
      </svg>
      {props.tooltip}
    </div>
  ),
)

export const BarView = View.make(
  "BarView",
  {
    label: Props.Reactive(Schema.String),
    x: Props.Reactive(Schema.Finite),
    y: Props.Reactive(Schema.Finite),
    width: Props.Reactive(Schema.Finite),
    height: Props.Reactive(Schema.Finite),
    onFocus: Props.Action,
    onBlur: Props.Action,
    onPointerenter: Props.Action,
    onPointerleave: Props.Action,
  },
  (props) => (
    <rect
      role="img"
      tabindex={0}
      aria-label={props.label}
      x={props.x}
      y={props.y}
      width={props.width}
      height={props.height}
      onFocus={props.onFocus}
      onBlur={props.onBlur}
      onPointerenter={props.onPointerenter}
      onPointerleave={props.onPointerleave}
    />
  ),
)

export const TooltipView = View.make("TooltipView", { text: Props.Reactive(Schema.String) }, (props) => (
  <p role="tooltip" class="tooltip">
    {props.text}
  </p>
))

export const LineChartView = View.make(
  "LineChartView",
  { label: Props.Reactive(Schema.String), lines: Props.Element },
  (props) => (
    <svg
      role="img"
      aria-label={props.label}
      viewBox="0 0 320 170"
      width="320"
      height="170"
    >
      {props.lines}
    </svg>
  ),
)

export const LineView = View.make("LineView", { points: Props.Reactive(Schema.String) }, (props) => (
  <polyline fill="none" stroke="currentColor" points={props.points} />
))
