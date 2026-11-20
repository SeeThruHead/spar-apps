import { For, Props, Reactive, compose, withHandlers, withProps } from "spar"
import { BarChart, LineChart } from "./Charts.tsx"
import { Model, Row } from "./sales.ts"

const TableRow = compose(
  withProps({ row: Props.Reactive(Row) }),
  withHandlers((props) => ({
    label: Reactive.map(props.row, (row) => row.label),
    cells: Reactive.map(props.row, (row) => row.cells),
    total: Reactive.map(props.row, (row) => String(row.total)),
  })),
)((props) => (
  <tr>
    <td>{props.label}</td>
    <For each={props.cells} by={(cell) => cell.key}>
      {(cell) => <td>{Reactive.map(cell, (now) => String(now.value))}</td>}
    </For>
    <td>{props.total}</td>
  </tr>
))

export const Report = compose(
  withProps({ model: Props.Reactive(Model) }),
  withHandlers((props) => ({
    headers: Reactive.map(props.model, (model) => model.headers),
    rows: Reactive.map(props.model, (model) => model.rows),
    total: Reactive.map(props.model, (model) => String(model.total)),
  })),
)((props) => (
  <div class="report">
    <table aria-label="Monthly sales">
      <thead>
        <tr>
          <For each={props.headers} by={(header) => header}>
            {(_header, key) => <th scope="col">{key}</th>}
          </For>
        </tr>
      </thead>
      <tbody>
        <For each={props.rows} by={(row) => row.month}>
          {(row) => <TableRow row={row} />}
        </For>
      </tbody>
    </table>
    <p role="status" aria-label="Total sales">
      {props.total}
    </p>
    <BarChart model={props.model} />
    <LineChart model={props.model} />
  </div>
))
