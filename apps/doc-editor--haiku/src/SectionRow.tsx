import { Effect, Schema, Stream, pipe } from "effect"
import {
  Form,
  Handle,
  Props,
  Reactive,
  Show,
  UiState,
  View,
  compose,
  withEffect,
  withEffectProps,
  withHandlers,
  withProps,
  withUiState,
} from "spar"
import {
  AlertText,
  DocumentStore,
  EditingId,
  FocusRequest,
  Section,
  Sections,
  headingProblem,
} from "./DocumentStore.ts"

const EditFields = Schema.Struct({ heading: Schema.String, body: Schema.String })

const EditButton = compose(
  withProps({
    id: Schema.String,
    heading: Props.Reactive(Schema.String),
    editing: Props.State(EditingId),
    restore: Props.State(EditingId),
  }),
  withEffectProps(
    Effect.fnUntraced(function* () {
      const handle = yield* Handle.make
      return { handle }
    }),
  ),
  withHandlers((props) => ({
    onEdit: Effect.gen(function* () {
      yield* UiState.set(props.editing, props.id)
      yield* UiState.set(props.restore, null)
    }),
  })),
  withEffect((props) =>
    Effect.gen(function* () {
      const current = yield* props.restore.get
      if (current === props.id) {
        yield* Handle.focus(props.handle)
      }
    }),
  ),
)((props) => (
  <button type="button" ref={props.handle} onClick={props.onEdit}>
    Edit {props.heading}
  </button>
))

const EditSection = compose(
  withProps({
    id: Schema.String,
    section: Props.Reactive(Section),
    sections: Props.Reactive(Sections),
    editing: Props.State(EditingId),
    restore: Props.State(EditingId),
  }),
  withUiState("alert", AlertText, null),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const doc = yield* Effect.service(DocumentStore)
      const initial = yield* props.section.get
      const form = yield* Form.make(EditFields, { heading: initial.heading, body: initial.body })
      const headingInput = yield* Handle.make
      return {
        headingInput,
        heading: form.field("heading"),
        body: form.field("body"),
        onSubmit: form.submit((values) =>
          Effect.gen(function* () {
            const all = yield* props.sections.get
            const heading = values.heading.trim()
            const problem = headingProblem(heading, all, props.id)
            if (problem !== null) {
              yield* UiState.set(props.alert, problem)
            } else {
              yield* UiState.set(props.alert, null)
              yield* doc.commands.edited({ id: props.id, heading, body: values.body })
              yield* UiState.set(props.editing, null)
              yield* UiState.set(props.restore, props.id)
            }
          }),
        ),
        onCancel: Effect.gen(function* () {
          yield* UiState.set(props.editing, null)
          yield* UiState.set(props.restore, props.id)
        }),
      }
    }),
  ),
  withEffect((props) => Handle.focus(props.headingInput)),
)((props) => (
  <form aria-label="Edit section" onSubmit={props.onSubmit}>
    <input type="text" aria-label="Heading" {...Form.text(props.heading)} ref={props.headingInput} />
    <textarea aria-label="Body" {...Form.text(props.body)} />
    <Show when={Reactive.map(props.alert, (message) => message !== null)}>
      <p role="alert">{Reactive.map(props.alert, (message) => message ?? "")}</p>
    </Show>
    <button type="submit">Save</button>
    <button type="button" onClick={props.onCancel}>
      Cancel
    </button>
  </form>
))

export const SectionRow = compose(
  withProps({
    id: Schema.String,
    section: Props.Reactive(Section),
    sections: Props.Reactive(Sections),
    editing: Props.State(EditingId),
    restore: Props.State(EditingId),
    focusRequest: Props.Reactive(FocusRequest),
  }),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const doc = yield* Effect.service(DocumentStore)
      const region = yield* Handle.make
      const editButton = yield* View.child(EditButton, {
        id: props.id,
        heading: Reactive.map(props.section, (now) => now.heading),
        editing: props.editing,
        restore: props.restore,
      })
      const editSection = yield* pipe(
        Reactive.map(props.editing, (current) => current === props.id),
        Reactive.when(EditSection, {
          id: props.id,
          section: props.section,
          sections: props.sections,
          editing: props.editing,
          restore: props.restore,
        }),
      )
      return {
        region,
        editButton,
        editSection,
        onUp: Effect.gen(function* () {
          yield* doc.commands.moved({ id: props.id, by: -1 })
        }),
        onDown: Effect.gen(function* () {
          yield* doc.commands.moved({ id: props.id, by: 1 })
        }),
        onDelete: Effect.gen(function* () {
          yield* doc.commands.deleted(props.id)
        }),
      }
    }),
  ),
  withEffect((props) =>
    Stream.runForEach(props.focusRequest.changes, (request) =>
      Effect.gen(function* () {
        if (request !== null && request.id === props.id) {
          yield* Handle.focus(props.region)
        }
      }),
    ),
  ),
)((props) => (
  <section
    role="region"
    aria-label={Reactive.map(props.section, (now) => now.heading)}
    tabIndex={-1}
    ref={props.region}
  >
    {props.editSection}
    <Show when={Reactive.map(props.editing, (current) => current !== props.id)}>
      <div>
        <h2>{Reactive.map(props.section, (now) => now.heading)}</h2>
        <p>{Reactive.map(props.section, (now) => now.body)}</p>
        {props.editButton}
        <button
          type="button"
          disabled={Reactive.map(props.sections, (all) => all[0]?.id === props.id)}
          onClick={props.onUp}
        >
          Move {Reactive.map(props.section, (now) => now.heading)} up
        </button>
        <button
          type="button"
          disabled={Reactive.map(props.sections, (all) => all[all.length - 1]?.id === props.id)}
          onClick={props.onDown}
        >
          Move {Reactive.map(props.section, (now) => now.heading)} down
        </button>
        <button type="button" onClick={props.onDelete}>
          Delete {Reactive.map(props.section, (now) => now.heading)}
        </button>
      </div>
    </Show>
  </section>
))
