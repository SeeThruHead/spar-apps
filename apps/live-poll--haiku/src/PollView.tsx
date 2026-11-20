import { Schema } from "effect"
import { Props, View } from "spar"
import { Choice } from "./PollModel.ts"

export const ResultRowView = View.make(
  "ResultRowView",
  {
    choice: Props.Reactive(Schema.String),
    text: Props.Reactive(Schema.String),
    percent: Props.Reactive(Schema.String),
    bar: Props.Reactive(Schema.String),
  },
  (props) => (
    <li class="result">
      <span>{props.text}</span>
      <span
        class="bar"
        role="meter"
        aria-label={props.choice}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={props.percent}
        style={props.bar}
      />
    </li>
  ),
)

export const AlertView = View.make(
  "AlertView",
  { message: Schema.String },
  (props) => <p role="alert" class="alert">{props.message}</p>,
)

export const PollView = View.make(
  "PollView",
  {
    status: Props.Reactive(Schema.String),
    voting: Props.Reactive(Schema.Boolean),
    total: Props.Reactive(Schema.String),
    rows: Props.Element,
    alert: Props.Element,
    onVote: Props.Callback(Choice),
  },
  (props) => (
    <main>
      <h1>Live poll</h1>
      <h2>Which language should the team learn next?</h2>
      <div class="votes">
        <button type="button" disabled={props.voting} onClick={() => props.onVote("Rust")}>
          Vote for Rust
        </button>
        <button type="button" disabled={props.voting} onClick={() => props.onVote("Go")}>
          Vote for Go
        </button>
        <button type="button" disabled={props.voting} onClick={() => props.onVote("Elixir")}>
          Vote for Elixir
        </button>
        <button type="button" disabled={props.voting} onClick={() => props.onVote("Zig")}>
          Vote for Zig
        </button>
      </div>
      <p role="status" aria-label="Your vote">
        {props.status}
      </p>
      {props.alert}
      <h2>Results</h2>
      <p role="status" aria-label="Total votes">
        {props.total}
      </p>
      <ul aria-label="Results">{props.rows}</ul>
    </main>
  ),
)
