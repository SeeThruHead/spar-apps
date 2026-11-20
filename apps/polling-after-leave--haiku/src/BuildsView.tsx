import { Schema } from "effect"
import { Props, View } from "spar"

export const LoadingView = View.make("LoadingView", {}, () => <p>Loading builds…</p>)

export const BuildRowView = View.make(
  "BuildRowView",
  {
    build: Schema.String,
    project: Props.Reactive(Schema.String),
    status: Props.Reactive(Schema.String),
  },
  (props) => (
    <tr>
      <td>{props.build}</td>
      <td>{props.project}</td>
      <td>{props.status}</td>
    </tr>
  ),
)

export const TableView = View.make(
  "TableView",
  {
    rows: Props.Element,
    running: Props.Reactive(Schema.Int),
  },
  (props) => (
    <div>
      <table aria-label="Builds">
        <thead>
          <tr>
            <th scope="col">Build</th>
            <th scope="col">Project</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>{props.rows}</tbody>
      </table>
      <p role="status" aria-label="Running builds">
        {props.running}
      </p>
    </div>
  ),
)

export const BuildsView = View.make(
  "BuildsView",
  {
    loading: Props.Element,
    table: Props.Element,
  },
  (props) => (
    <section>
      <h1>Builds</h1>
      {props.loading}
      {props.table}
    </section>
  ),
)
