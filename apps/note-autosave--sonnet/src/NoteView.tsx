import { Schema } from "effect"
import { Props, View } from "spar"

export const NoteView = View.make(
  "NoteView",
  {
    text: Props.Reactive(Schema.String),
    status: Props.Reactive(Schema.String),
    serverText: Props.Reactive(Schema.String),
    serverVersion: Props.Reactive(Schema.String),
    onInput: Props.Callback(Schema.String),
  },
  (props) => (
    <main>
      <h1>Note</h1>
      <textarea
        aria-label="Note text"
        value={props.text}
        onInput={(event) => props.onInput(event.currentTarget.value)}
      />
      <p>
        <output aria-label="Save state">{props.status}</output>
      </p>
      <section aria-label="Server copy">
        <p>{props.serverText}</p>
        <output aria-label="Server version">{props.serverVersion}</output>
      </section>
    </main>
  ),
)
