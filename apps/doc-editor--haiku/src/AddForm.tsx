import { Effect, Schema } from "effect"
import {
  Form,
  Props,
  Reactive,
  Show,
  UiState,
  compose,
  withEffectProps,
  withProps,
  withUiState,
} from "spar"
import { AlertText, DocumentStore, Sections, headingProblem } from "./DocumentStore.ts"

const AddFields = Schema.Struct({ heading: Schema.String, body: Schema.String })

export const AddForm = compose(
  withProps({
    addGen: Props.State(Schema.Int),
    sections: Props.Reactive(Sections),
  }),
  withUiState("alert", AlertText, null),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const doc = yield* Effect.service(DocumentStore)
      const form = yield* Form.make(AddFields, { heading: "", body: "" })
      return {
        heading: form.field("heading"),
        body: form.field("body"),
        onSubmit: form.submit((values) =>
          Effect.gen(function* () {
            const all = yield* props.sections.get
            const problem = headingProblem(values.heading, all, null)
            if (problem !== null) {
              yield* UiState.set(props.alert, problem)
            } else {
              yield* UiState.set(props.alert, null)
              yield* doc.commands.added({ heading: values.heading.trim(), body: values.body })
              yield* UiState.update(props.addGen, (gen) => gen + 1)
            }
          }),
        ),
      }
    }),
  ),
)((props) => (
  <form aria-label="Add section" onSubmit={props.onSubmit}>
    <input type="text" aria-label="Heading" {...Form.text(props.heading)} />
    <textarea aria-label="Body" {...Form.text(props.body)} />
    <Show when={Reactive.map(props.alert, (message) => message !== null)}>
      <p role="alert">{Reactive.map(props.alert, (message) => message ?? "")}</p>
    </Show>
    <button type="submit">Add section</button>
  </form>
))
