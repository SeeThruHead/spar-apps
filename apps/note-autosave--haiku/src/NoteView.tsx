import { Schema } from "effect"
import { Props, View } from "spar"

export const NoteView = View.make(
  "NoteView",
  {
    text: Props.Reactive(Schema.String),
    saveState: Props.Reactive(Schema.String),
    savedText: Props.Reactive(Schema.String),
    savedVersion: Props.Reactive(Schema.String),
    onEdit: Props.Callback(Schema.String),
  },
  (props) => (
    <main class="note">
      <h1>Note</h1>
      <textarea
        aria-label="Note text"
        value={props.text}
        onInput={(event) => props.onEdit(event.currentTarget.value)}
      />
      <p role="status" aria-label="Save state">
        {props.saveState}
      </p>
      <section aria-label="Server copy">
        <p>{props.savedText}</p>
        <p>
          Version{" "}
          <span role="status" aria-label="Server version">
            {props.savedVersion}
          </span>
        </p>
      </section>
    </main>
  ),
)
