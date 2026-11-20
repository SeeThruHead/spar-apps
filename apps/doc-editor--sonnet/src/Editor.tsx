import { Effect, Schema, Stream } from "effect"
import {
  Events,
  For,
  Handle,
  Props,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withProps,
} from "spar"
import { DocStore } from "./DocStore.ts"
import { EditorStore } from "./EditorStore.ts"
import { changes } from "./changes.ts"
import { Entry, Row } from "./model.ts"

const withOutlineEntry = Effect.fnUntraced(function* (props: {
  readonly entry: Reactive.Reactive<Entry>
}) {
  const editor = yield* EditorStore
  const current = yield* props.entry.get

  return {
    heading: Reactive.map(props.entry, (entry) => entry.heading),
    onJump: editor.commands.focusAsked({ id: current.id }),
  }
})

const OutlineItem = compose(
  withProps({ entry: Props.Reactive(Entry) }),
  withOutlineEntry,
)((props) => (
  <li>
    <button type="button" onClick={props.onJump}>
      {props.heading}
    </button>
  </li>
))

const withEditDraft = Effect.fnUntraced(function* (props: {
  readonly row: Reactive.Reactive<Row>
}) {
  const editor = yield* EditorStore
  const c = yield* changes
  const current = yield* props.row.get
  const heading = yield* UiState.make("heading", Schema.String, current.heading)
  const body = yield* UiState.make("body", Schema.String, current.body)
  const error = yield* UiState.make("error", Schema.String, "")

  return {
    heading,
    body,
    error,
    invalid: Reactive.map(error, (message) => message !== ""),
    onSave: Effect.gen(function* () {
      const problem = yield* c.edit(current.id, yield* heading.get, yield* body.get)

      yield* UiState.set(error, problem ?? "")

      if (problem === null) {
        yield* editor.commands.editClosed()
      }
    }),
    onCancel: editor.commands.editClosed(),
  }
})

const EditForm = compose(
  withProps({ row: Props.Reactive(Row), field: Props.Handle }),
  withEditDraft,
)((props) => (
  <form aria-label="Edit section" onSubmit={Events.prevent(props.onSave)}>
    <label>
      <span>Heading</span>
      <input
        type="text"
        ref={props.field}
        value={props.heading}
        onInput={(event) => UiState.set(props.heading, event.currentTarget.value)}
      />
    </label>
    <label>
      <span>Body</span>
      <textarea
        value={props.body}
        onInput={(event) => UiState.set(props.body, event.currentTarget.value)}
      />
    </label>
    <Show when={props.invalid}>
      <p role="alert">{props.error}</p>
    </Show>
    <button type="submit">Save</button>
    <button type="button" onClick={props.onCancel}>
      Cancel
    </button>
  </form>
))

const withRow = Effect.fnUntraced(function* (props: { readonly row: Reactive.Reactive<Row> }) {
  const editor = yield* EditorStore
  const c = yield* changes
  const current = yield* props.row.get
  const region = yield* Handle.make
  const editButton = yield* Handle.make
  const headingField = yield* Handle.make

  return {
    id: current.id,
    region,
    editButton,
    headingField,
    focus: editor.select.focus,
    heading: Reactive.map(props.row, (row) => row.heading),
    body: Reactive.map(props.row, (row) => row.body),
    editLabel: Reactive.map(props.row, (row) => `Edit ${row.heading}`),
    upLabel: Reactive.map(props.row, (row) => `Move ${row.heading} up`),
    downLabel: Reactive.map(props.row, (row) => `Move ${row.heading} down`),
    deleteLabel: Reactive.map(props.row, (row) => `Delete ${row.heading}`),
    isFirst: Reactive.map(props.row, (row) => row.first),
    isLast: Reactive.map(props.row, (row) => row.last),
    editing: Reactive.map(props.row, (row) => row.editing),
    viewing: Reactive.map(props.row, (row) => !row.editing),
    onEdit: editor.commands.editOpened({ id: current.id }),
    onUp: c.move(current.id, -1),
    onDown: c.move(current.id, 1),
    onDelete: c.remove(current.id),
  }
})

const SectionRow = compose(
  withProps({ row: Props.Reactive(Row) }),
  withRow,
  withEffect((props) =>
    Stream.runForEach(Stream.drop(props.focus.changes, 1), (request) => {
      const targets = {
        region: props.region,
        edit: props.editButton,
        heading: props.headingField,
      }

      return request.id === props.id
        ? Effect.ignore(Handle.focus(targets[request.target]))
        : Effect.void
    }),
  ),
)((props) => (
  <section role="region" aria-label={props.heading} tabIndex={-1} ref={props.region}>
    <Show when={props.viewing}>
      <div>
      <h2>{props.heading}</h2>
      <p>{props.body}</p>
      <button type="button" ref={props.editButton} aria-label={props.editLabel} onClick={props.onEdit}>
        Edit
      </button>
      <button type="button" aria-label={props.upLabel} disabled={props.isFirst} onClick={props.onUp}>
        Up
      </button>
      <button
        type="button"
        aria-label={props.downLabel}
        disabled={props.isLast}
        onClick={props.onDown}
      >
        Down
      </button>
      <button type="button" aria-label={props.deleteLabel} onClick={props.onDelete}>
        Delete
      </button>
      </div>
    </Show>
    <Show when={props.editing}>
      <EditForm row={props.row} field={props.headingField} />
    </Show>
  </section>
))

const withAddDraft = Effect.fnUntraced(function* () {
  const c = yield* changes
  const heading = yield* UiState.make("heading", Schema.String, "")
  const body = yield* UiState.make("body", Schema.String, "")
  const error = yield* UiState.make("error", Schema.String, "")

  return {
    heading,
    body,
    error,
    invalid: Reactive.map(error, (message) => message !== ""),
    onSubmit: Effect.gen(function* () {
      const problem = yield* c.add(yield* heading.get, yield* body.get)

      yield* UiState.set(error, problem ?? "")

      if (problem === null) {
        yield* UiState.set(heading, "")
        yield* UiState.set(body, "")
      }
    }),
  }
})

const AddForm = compose(withAddDraft)((props) => (
  <form aria-label="Add section" onSubmit={Events.prevent(props.onSubmit)}>
    <label>
      <span>Heading</span>
      <input
        type="text"
        value={props.heading}
        onInput={(event) => UiState.set(props.heading, event.currentTarget.value)}
      />
    </label>
    <label>
      <span>Body</span>
      <textarea
        value={props.body}
        onInput={(event) => UiState.set(props.body, event.currentTarget.value)}
      />
    </label>
    <Show when={props.invalid}>
      <p role="alert">{props.error}</p>
    </Show>
    <button type="submit">Add section</button>
  </form>
))

const withDocument = Effect.fnUntraced(function* () {
  const doc = yield* DocStore
  const editor = yield* EditorStore
  const c = yield* changes
  const both = yield* Reactive.zip(doc.select.sections, editor.select.editing)

  return {
    count: Reactive.map(doc.select.sections, (sections) => String(sections.length)),
    outline: Reactive.map(doc.select.sections, (sections) =>
      sections.map(({ id, heading }) => ({ id, heading })),
    ),
    rows: Reactive.map(both, ([sections, editing]) =>
      sections.map((section, index) => ({
        ...section,
        first: index === 0,
        last: index === sections.length - 1,
        editing: section.id === editing,
      })),
    ),
    cannotUndo: Reactive.map(editor.select.canUndo, (can) => !can),
    cannotRedo: Reactive.map(editor.select.canRedo, (can) => !can),
    onUndo: c.undo,
    onRedo: c.redo,
  }
})

export const Editor = compose(withDocument)((props) => (
  <div class="editor">
    <h1>Document</h1>
    <div class="toolbar">
      <button type="button" disabled={props.cannotUndo} onClick={props.onUndo}>
        Undo
      </button>
      <button type="button" disabled={props.cannotRedo} onClick={props.onRedo}>
        Redo
      </button>
      <span role="status" aria-label="Section count">
        {props.count}
      </span>
    </div>
    <nav aria-label="Outline">
      <ul>
        <For each={props.outline} by={(entry) => String(entry.id)}>
          {(entry) => <OutlineItem entry={entry} />}
        </For>
      </ul>
    </nav>
    <main>
      <For each={props.rows} by={(row) => String(row.id)}>
        {(row) => <SectionRow row={row} />}
      </For>
      <AddForm />
    </main>
  </div>
))
