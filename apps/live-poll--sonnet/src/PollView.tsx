import { Schema } from "effect"
import { Props, View } from "spar"

export const PollView = View.make(
  "PollView",
  {
    yourVote: Props.Reactive(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    alert: Props.Element,
    total: Props.Reactive(Schema.String),
    rows: Props.Element,
    onVote: Props.Callback(Schema.String),
  },
  (props) => (
    <main class="poll">
      <h1>Live poll</h1>
      <h2>Which language should the team learn next?</h2>
      <div class="options">
        <button type="button" disabled={props.busy} onClick={() => props.onVote("Rust")}>
          Vote for Rust
        </button>
        <button type="button" disabled={props.busy} onClick={() => props.onVote("Go")}>
          Vote for Go
        </button>
        <button type="button" disabled={props.busy} onClick={() => props.onVote("Elixir")}>
          Vote for Elixir
        </button>
        <button type="button" disabled={props.busy} onClick={() => props.onVote("Zig")}>
          Vote for Zig
        </button>
      </div>
      <p role="status" aria-label="Your vote">
        {props.yourVote}
      </p>
      {props.alert}
      <h2>Results</h2>
      <p role="status" aria-label="Total votes">
        {props.total}
      </p>
      <ul aria-label="Results" class="results">
        {props.rows}
      </ul>
    </main>
  ),
)
