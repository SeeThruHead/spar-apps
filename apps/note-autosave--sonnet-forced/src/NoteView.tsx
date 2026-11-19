import { Schema } from "effect"
import { Props, View } from "spar"

export const NoteView = View.make(
  "NoteView",
  {
    text: Props.Reactive(Schema.String),
    status: Props.Reactive(Schema.String),
    serverText: Props.Reactive(Schema.String),
    version: Props.Reactive(Schema.String),
    onEdit: Props.Callback(Schema.String),
  },
  (props) => (
    <main>
      <h1>Note</h1>
      <textarea
        aria-label="Note text"
        rows={8}
        cols={60}
        value={props.text}
        onInput={(event) => props.onEdit(event.currentTarget.value)}
      ></textarea>
      <p>
        <output aria-label="Save state">{props.status}</output>
      </p>
      <section aria-label="Server copy">
        <h2>Server copy</h2>
        <p>{props.serverText}</p>
        <p>
          Version <output aria-label="Server version">{props.version}</output>
        </p>
      </section>
    </main>
  ),
)
