import { Effect, Schema } from "effect"
import {
  Events,
  For,
  Form,
  Handle,
  Props,
  Reactive,
  Show,
  UiState,
  compose,
  withEffectProps,
  withHandlers,
  withProps,
  withStore,
  withUiState,
} from "spar"
import {
  DocStore,
  HistoryStore,
  Section,
  SectionFields,
  asChange,
  problemOf,
} from "./Document.ts"

const SectionEdit = compose(
  withProps({
    section: Props.Reactive(Section),
    editing: Props.State(Schema.NullOr(Schema.Int)),
    editButton: Props.Handle,
    headingInput: Props.Handle,
  }),
  withStore(DocStore, (store) => ({
    sections: store.select.sections,
    edited: store.commands.edited,
  })),
  withStore(HistoryStore, (history) => ({
    recorded: history.commands.recorded,
  })),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const current = yield* props.section.get
      const form = yield* Form.make(SectionFields, { heading: current.heading, body: current.body })
      const refusal = yield* UiState.make("refusal", Schema.String, "")
      const close = Effect.gen(function* () {
        yield* UiState.set(props.editing, null)
        yield* Effect.yieldNow
        yield* Handle.focus(props.editButton)
      })
      const save = (values: typeof SectionFields.Type) =>
        Effect.gen(function* () {
          const sections = yield* props.sections.get
          const heading = values.heading.trim()
          const problem = problemOf(sections, heading, current.id)
          if (problem !== null) {
            yield* UiState.set(refusal, problem)
            return
          }
          yield* UiState.set(refusal, "")
          const unchanged = heading === current.heading && values.body === current.body
          if (!unchanged) {
            yield* props.recorded(sections)
            yield* props.edited({ id: current.id, heading, body: values.body })
          }
          yield* close
        })
      return {
        heading: form.field("heading"),
        body: form.field("body"),
        refusal,
        close,
        onSubmit: form.submitThen(save, Effect.void),
      }
    }),
  ),
)((props) => (
  <form aria-label="Edit section" onSubmit={Events.prevent(props.onSubmit)}>
    <Show when={Reactive.map(props.refusal, (text) => text !== "")}>
      <p role="alert">{props.refusal}</p>
    </Show>
    <label>
      Heading <input aria-label="Heading" ref={props.headingInput} {...Form.text(props.heading)} />
    </label>
    <label>
      Body <textarea aria-label="Body" {...Form.text(props.body)} />
    </label>
    <button type="submit">Save</button>
    <button type="button" onClick={props.close}>
      Cancel
    </button>
  </form>
))

const SectionRow = compose(
  withProps({
    section: Props.Reactive(Section),
    editing: Props.State(Schema.NullOr(Schema.Int)),
  }),
  withStore(DocStore, (store) => ({
    sections: store.select.sections,
    moved: store.commands.moved,
    deleted: store.commands.deleted,
  })),
  withStore(HistoryStore, (history) => ({
    recorded: history.commands.recorded,
  })),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const current = yield* props.section.get
      const editButton = yield* Handle.make
      const headingInput = yield* Handle.make
      return {
        id: current.id,
        editButton,
        headingInput,
        isEditing: Reactive.map(props.editing, (now) => now === current.id),
      }
    }),
  ),
  withHandlers((props) => ({
    heading: Reactive.map(props.section, (now) => now.heading),
    body: Reactive.map(props.section, (now) => now.body),
    viewing: Reactive.map(props.isEditing, (on) => !on),
    first: Reactive.map(props.sections, (all) => all[0]?.id === props.id),
    last: Reactive.map(props.sections, (all) => all.at(-1)?.id === props.id),
    editLabel: Reactive.map(props.section, (now) => `Edit ${now.heading}`),
    upLabel: Reactive.map(props.section, (now) => `Move ${now.heading} up`),
    downLabel: Reactive.map(props.section, (now) => `Move ${now.heading} down`),
    deleteLabel: Reactive.map(props.section, (now) => `Delete ${now.heading}`),
    onEdit: Effect.gen(function* () {
      yield* UiState.set(props.editing, props.id)
      yield* Effect.yieldNow
      yield* Handle.focus(props.headingInput)
    }),
    onUp: asChange(props.sections, props.recorded, props.moved({ id: props.id, by: -1 })),
    onDown: asChange(props.sections, props.recorded, props.moved({ id: props.id, by: 1 })),
    onDelete: asChange(props.sections, props.recorded, props.deleted({ id: props.id })),
  })),
)((props) => (
  <section role="region" id={`section-${props.id}`} aria-label={props.heading} tabIndex={-1}>
    <Show when={props.viewing}>
      <div>
        <h2>{props.heading}</h2>
        <p>{props.body}</p>
        <p>
          <button type="button" ref={props.editButton} onClick={props.onEdit}>
            {props.editLabel}
          </button>{" "}
          <button type="button" disabled={props.first} onClick={props.onUp}>
            {props.upLabel}
          </button>{" "}
          <button type="button" disabled={props.last} onClick={props.onDown}>
            {props.downLabel}
          </button>{" "}
          <button type="button" onClick={props.onDelete}>
            {props.deleteLabel}
          </button>
        </p>
      </div>
    </Show>
    <Show when={props.isEditing}>
      <SectionEdit
        section={props.section}
        editing={props.editing}
        editButton={props.editButton}
        headingInput={props.headingInput}
      />
    </Show>
  </section>
))

const OutlineItem = compose(
  withProps({ section: Props.Reactive(Section) }),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const current = yield* props.section.get
      return {
        label: Reactive.map(props.section, (now) => now.heading),
        focus: Effect.sync(() => {
          document.getElementById(`section-${current.id}`)?.focus()
        }),
      }
    }),
  ),
)((props) => (
  <li>
    <button type="button" onClick={props.focus}>
      {props.label}
    </button>
  </li>
))

export const Editor = compose(
  withStore(DocStore, (store) => ({
    sections: store.select.sections,
    count: store.select.count,
    added: store.commands.added,
    restored: store.commands.restored,
  })),
  withStore(HistoryStore, (history) => ({
    past: history.select.past,
    future: history.select.future,
    recorded: history.commands.recorded,
    undone: history.commands.undone,
    redone: history.commands.redone,
  })),
  withUiState("editing", Schema.NullOr(Schema.Int), null),
  withUiState("refusal", Schema.String, ""),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const form = yield* Form.make(SectionFields, { heading: "", body: "" })
      const onValid = (values: typeof SectionFields.Type) =>
        Effect.gen(function* () {
          const sections = yield* props.sections.get
          const heading = values.heading.trim()
          const problem = problemOf(sections, heading, null)
          if (problem !== null) {
            yield* UiState.set(props.refusal, problem)
            return
          }
          yield* UiState.set(props.refusal, "")
          yield* props.recorded(sections)
          yield* props.added({ heading, body: values.body })
          yield* form.reset
        })
      return {
        heading: form.field("heading"),
        body: form.field("body"),
        onSubmit: form.submitThen(onValid, Effect.void),
      }
    }),
  ),
  withHandlers((props) => ({
    onUndo: Effect.gen(function* () {
      const past = yield* props.past.get
      const last = past.at(-1)
      if (last === undefined) return
      const current = yield* props.sections.get
      yield* props.undone(current)
      yield* props.restored(last)
      yield* UiState.set(props.editing, null)
    }),
    onRedo: Effect.gen(function* () {
      const future = yield* props.future.get
      const next = future.at(-1)
      if (next === undefined) return
      const current = yield* props.sections.get
      yield* props.redone(current)
      yield* props.restored(next)
      yield* UiState.set(props.editing, null)
    }),
  })),
)((props) => (
  <div class="editor">
    <h1>Document</h1>
    <div class="toolbar">
      <button
        type="button"
        disabled={Reactive.map(props.past, (all) => all.length === 0)}
        onClick={props.onUndo}
      >
        Undo
      </button>
      <button
        type="button"
        disabled={Reactive.map(props.future, (all) => all.length === 0)}
        onClick={props.onRedo}
      >
        Redo
      </button>
      <p role="status" aria-label="Section count">
        {props.count}
      </p>
    </div>
    <nav aria-label="Outline">
      <ol>
        <For each={props.sections} by={(section) => section.id}>
          {(section) => <OutlineItem section={section} />}
        </For>
      </ol>
    </nav>
    <main>
      <For each={props.sections} by={(section) => section.id}>
        {(section) => <SectionRow section={section} editing={props.editing} />}
      </For>
      <form aria-label="Add section" onSubmit={Events.prevent(props.onSubmit)}>
        <Show when={Reactive.map(props.refusal, (text) => text !== "")}>
          <p role="alert">{props.refusal}</p>
        </Show>
        <label>
          Heading <input aria-label="Heading" {...Form.text(props.heading)} />
        </label>
        <label>
          Body <textarea aria-label="Body" {...Form.text(props.body)} />
        </label>
        <button type="submit">Add section</button>
      </form>
    </main>
  </div>
))
