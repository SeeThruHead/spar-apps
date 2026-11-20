import { Schema } from "effect"
import { Props, View } from "spar"

export const ServerNoteView = View.make(
  "ServerNoteView",
  { text: Props.Reactive(Schema.String) },
  (props) => <li>{props.text}</li>,
)

export const MissingView = View.make("MissingView", {}, () => <h1>Not found</h1>)

export const ShellView = View.make(
  "ShellView",
  {
    waiting: Props.Reactive(Schema.String),
    toggleLabel: Props.Reactive(Schema.String),
    onToggle: Props.Action,
    serverCount: Props.Reactive(Schema.String),
    serverCalls: Props.Reactive(Schema.String),
    serverNotes: Props.Element,
    page: Props.Element,
  },
  (props) => (
    <div>
      <p>
        <output role="status" aria-label="Waiting to send">
          {props.waiting}
        </output>
      </p>
      <p>
        <button type="button" onClick={props.onToggle}>
          {props.toggleLabel}
        </button>
      </p>
      <section aria-label="Server copy">
        <h2>Server copy</h2>
        <p>
          <output role="status" aria-label="Notes on server">
            {props.serverCount}
          </output>
        </p>
        <p>
          <output role="status" aria-label="Server calls">
            {props.serverCalls}
          </output>
        </p>
        <ul aria-label="Server notes">{props.serverNotes}</ul>
      </section>
      {props.page}
    </div>
  ),
)
