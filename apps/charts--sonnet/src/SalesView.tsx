import { Schema } from "effect"
import { Props, View } from "spar"

export const RootView = View.make("RootView", { page: Props.Element }, (props) => (
  <main>{props.page}</main>
))

export const MissingView = View.make("MissingView", {}, () => <p>Page not found</p>)

export const LoadingView = View.make("LoadingView", {}, () => <p>Loading sales…</p>)

export const AlertView = View.make("AlertView", {}, () => (
  <p role="alert">The start month is after the end month</p>
))

export const SalesPageView = View.make(
  "SalesPageView",
  {
    region: Props.Reactive(Schema.String),
    from: Props.Reactive(Schema.String),
    to: Props.Reactive(Schema.String),
    onRegion: Props.Callback(Schema.String),
    onFrom: Props.Callback(Schema.String),
    onTo: Props.Callback(Schema.String),
    loading: Props.Element,
    alert: Props.Element,
    results: Props.Element,
  },
  (props) => (
    <div class="sales">
      <h1>Sales</h1>
      <div class="filters">
        <label for="filter-region">Region</label>
        <select
          id="filter-region"
          value={props.region}
          onChange={(event) => props.onRegion(event.currentTarget.value)}
        >
          <option value="all">All regions</option>
          <option value="north">North</option>
          <option value="south">South</option>
          <option value="west">West</option>
        </select>
        <label for="filter-from">From</label>
        <select
          id="filter-from"
          value={props.from}
          onChange={(event) => props.onFrom(event.currentTarget.value)}
        >
          <option value="2026-01">Jan 2026</option>
          <option value="2026-02">Feb 2026</option>
          <option value="2026-03">Mar 2026</option>
          <option value="2026-04">Apr 2026</option>
          <option value="2026-05">May 2026</option>
          <option value="2026-06">Jun 2026</option>
        </select>
        <label for="filter-to">To</label>
        <select
          id="filter-to"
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
      </div>
      {props.loading}
      {props.alert}
      {props.results}
    </div>
  ),
)

export const ResultsView = View.make(
  "ResultsView",
  {
    total: Props.Reactive(Schema.String),
    table: Props.Element,
    bars: Props.Element,
    lines: Props.Element,
  },
  (props) => (
    <div class="results">
      <p role="status" aria-label="Total sales">
        {props.total}
      </p>
      {props.table}
      {props.bars}
      {props.lines}
    </div>
  ),
)

export const HeaderCellView = View.make(
  "HeaderCellView",
  { name: Props.Reactive(Schema.String) },
  (props) => <th scope="col">{props.name}</th>,
)

export const CellView = View.make(
  "CellView",
  { value: Props.Reactive(Schema.String) },
  (props) => <td>{props.value}</td>,
)

export const TableRowView = View.make(
  "TableRowView",
  {
    label: Props.Reactive(Schema.String),
    total: Props.Reactive(Schema.String),
    cells: Props.Element,
  },
  (props) => (
    <tr>
      <td>{props.label}</td>
      {props.cells}
      <td>{props.total}</td>
    </tr>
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

export const BarView = View.make(
  "BarView",
  {
    name: Props.Reactive(Schema.String),
    x: Props.Reactive(Schema.String),
    y: Props.Reactive(Schema.String),
    width: Props.Reactive(Schema.String),
    height: Props.Reactive(Schema.String),
    onEnter: Props.Action,
    onLeave: Props.Action,
    onFocus: Props.Action,
    onBlur: Props.Action,
  },
  (props) => (
    <rect
      role="img"
      tabindex="0"
      class="bar"
      aria-label={props.name}
      x={props.x}
      y={props.y}
      width={props.width}
      height={props.height}
      onPointerenter={props.onEnter}
      onPointerleave={props.onLeave}
      onFocus={props.onFocus}
      onBlur={props.onBlur}
    />
  ),
)

export const TooltipView = View.make(
  "TooltipView",
  { text: Props.Reactive(Schema.String) },
  (props) => <div role="tooltip">{props.text}</div>,
)

export const BarChartView = View.make(
  "BarChartView",
  { bars: Props.Element, tooltip: Props.Element },
  (props) => (
    <div class="bar-chart">
      <svg role="group" aria-label="Monthly totals" width="480" height="200">
        <line x1="0" y1="200" x2="480" y2="200" stroke="#444444" />
        {props.bars}
      </svg>
      {props.tooltip}
    </div>
  ),
)

export const LineView = View.make(
  "LineView",
  {
    points: Props.Reactive(Schema.String),
    color: Props.Reactive(Schema.String),
  },
  (props) => <polyline fill="none" stroke-width="2" stroke={props.color} points={props.points} />,
)

export const LineChartView = View.make(
  "LineChartView",
  { label: Props.Reactive(Schema.String), lines: Props.Element },
  (props) => (
    <svg role="img" aria-label={props.label} width="480" height="200">
      {props.lines}
    </svg>
  ),
)
