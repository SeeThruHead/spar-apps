import { Array as Arr, Effect, Option, Schema, Stream, pipe } from "effect"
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
  withEffect,
  withProps,
} from "spar"
import { DocStore, HistoryStore, Section, Sections, problemFor } from "./document.ts"

const Draft = Schema.Struct({ heading: Schema.String, body: Schema.String })

const RowView = Schema.Struct({
  id: Schema.String,
  heading: Schema.String,
  body: Schema.String,
  editing: Schema.Boolean,
  first: Schema.Boolean,
  last: Schema.Boolean,
})

const FocusTarget = Schema.Struct({
  id: Schema.String,
  part: Schema.Literals(["region", "edit"]),
})

const Focus = Schema.NullOr(FocusTarget)

const focusAt = (id: string, part: "region" | "edit"): typeof FocusTarget.Type => ({ id, part })

const MoveInput = Schema.Struct({ id: Schema.String, by: Schema.Finite })

const EditForm = compose(
  withProps({
    row: Props.Reactive(RowView),
    sections: Props.Reactive(Sections),
    pending: Props.State(Schema.NullOr(Section)),
    onSave: Props.Action,
    onClose: Props.Callback(Schema.String),
  }),
  (props) =>
    Effect.gen(function* () {
      const now = yield* props.row.get
      const form = yield* Form.make(Draft, { heading: now.heading, body: now.body })
      const problem = yield* UiState.make("problem", Schema.NullOr(Schema.String), null)
      const headingRef = yield* Handle.make
      const check = ({ heading, body }: typeof Draft.Type) =>
        Effect.gen(function* () {
          const clean = heading.trim()
          const list = yield* props.sections.get
          const reason = problemFor(list, clean, now.id)
          yield* UiState.set(problem, reason)
          if (reason === null) {
            yield* UiState.set(props.pending, { id: now.id, heading: clean, body })
          }
        })
      return {
        heading: form.field("heading"),
        body: form.field("body"),
        problem,
        headingRef,
        onSubmit: [form.submit(check), props.onSave],
        onCancel: props.onClose(now.id),
      }
    }),
  withEffect((props: { readonly headingRef: Handle.Handle }) => Handle.focus(props.headingRef)),
)((props) => (
  <form aria-label="Edit section" onSubmit={Events.prevent(props.onSubmit)}>
    <label>
      Heading <input {...Form.text(props.heading)} ref={props.headingRef} />
    </label>
    <label>
      Body <textarea {...Form.text(props.body)} />
    </label>
    <Show when={Reactive.map(props.problem, (found) => found !== null)}>
      <p role="alert">{Reactive.map(props.problem, (found) => found ?? "")}</p>
    </Show>
    <button type="submit">Save</button>
    <button type="button" onClick={props.onCancel}>
      Cancel
    </button>
  </form>
))

const SectionRow = compose(
  withProps({
    row: Props.Reactive(RowView),
    focus: Props.Reactive(Focus),
    sections: Props.Reactive(Sections),
    pending: Props.State(Schema.NullOr(Section)),
    onEdit: Props.Callback(Schema.String),
    onMove: Props.Callback(MoveInput),
    onDelete: Props.Callback(Schema.String),
    onSave: Props.Action,
    onClose: Props.Callback(Schema.String),
  }),
  (props) =>
    Effect.gen(function* () {
      const now = yield* props.row.get
      const region = yield* Handle.make
      const edit = yield* Handle.make
      const form = yield* pipe(
        Reactive.map(props.row, (current) => current.editing),
        Reactive.when(EditForm, {
          row: props.row,
          sections: props.sections,
          pending: props.pending,
          onSave: props.onSave,
          onClose: props.onClose,
        }),
      )
      return { id: now.id, region, edit, form }
    }),
  withEffect((props) =>
    Stream.runForEach(props.focus.changes, (request) =>
      Effect.flatMap(props.row.get, (now) => {
        if (request === null || request.id !== now.id) return Effect.void
        return request.part === "region" ? Handle.focus(props.region) : Handle.focus(props.edit)
      }),
    ),
  ),
)((props) => (
  <section
    role="region"
    aria-label={Reactive.map(props.row, (now) => now.heading)}
    tabIndex={-1}
    ref={props.region}
  >
    <Show when={Reactive.map(props.row, (now) => !now.editing)}>
      <div>
        <h2>{Reactive.map(props.row, (now) => now.heading)}</h2>
        <p>{Reactive.map(props.row, (now) => now.body)}</p>
        <button
          type="button"
          ref={props.edit}
          aria-label={Reactive.map(props.row, (now) => `Edit ${now.heading}`)}
          onClick={props.onEdit(props.id)}
        >
          Edit
        </button>
        <button
          type="button"
          aria-label={Reactive.map(props.row, (now) => `Move ${now.heading} up`)}
          disabled={Reactive.map(props.row, (now) => now.first)}
          onClick={props.onMove({ id: props.id, by: -1 })}
        >
          Up
        </button>
        <button
          type="button"
          aria-label={Reactive.map(props.row, (now) => `Move ${now.heading} down`)}
          disabled={Reactive.map(props.row, (now) => now.last)}
          onClick={props.onMove({ id: props.id, by: 1 })}
        >
          Down
        </button>
        <button
          type="button"
          aria-label={Reactive.map(props.row, (now) => `Delete ${now.heading}`)}
          onClick={props.onDelete(props.id)}
        >
          Delete
        </button>
      </div>
    </Show>
    {props.form}
  </section>
))

const withEditor = () =>
  Effect.gen(function* () {
    const doc = yield* Effect.service(DocStore)
    const hist = yield* Effect.service(HistoryStore)
    const editing = yield* UiState.make("editing", Schema.NullOr(Schema.String), null)
    const focus = yield* UiState.make("focus", Focus, null)
    const pending = yield* UiState.make("pending", Schema.NullOr(Section), null)
    const addProblem = yield* UiState.make("addProblem", Schema.NullOr(Schema.String), null)
    const addForm = yield* Form.make(Draft, { heading: "", body: "" })
    const pairs = yield* Reactive.zip(doc.select.sections, editing)
    const rows = Reactive.map(pairs, ([list, current]) =>
      list.map((section, index) => ({
        id: section.id,
        heading: section.heading,
        body: section.body,
        editing: section.id === current,
        first: index === 0,
        last: index === list.length - 1,
      })),
    )
    const count = Reactive.map(doc.select.sections, (list) => String(list.length))
    const noUndo = Reactive.map(hist.select.past, (past) => past.length === 0)
    const noRedo = Reactive.map(hist.select.future, (future) => future.length === 0)

    function recorded<A, E, R>(change: Effect.Effect<A, E, R>) {
      return Effect.gen(function* () {
        const before = yield* doc.select.sections.get
        yield* change
        const after = yield* doc.select.sections.get
        if (JSON.stringify(before) !== JSON.stringify(after)) {
          yield* hist.commands.recorded(before)
        }
      })
    }

    const undo = Effect.gen(function* () {
      const past = yield* hist.select.past.get
      const previous = Arr.last(past)
      if (Option.isNone(previous)) return
      const current = yield* doc.select.sections.get
      yield* UiState.set(editing, null)
      yield* doc.commands.restored(previous.value)
      yield* hist.commands.undone(current)
    })

    const redo = Effect.gen(function* () {
      const future = yield* hist.select.future.get
      const next = Arr.head(future)
      if (Option.isNone(next)) return
      const current = yield* doc.select.sections.get
      yield* UiState.set(editing, null)
      yield* doc.commands.restored(next.value)
      yield* hist.commands.redone(current)
    })

    const closeEdit = (id: string) =>
      Effect.gen(function* () {
        yield* UiState.set(editing, null)
        yield* UiState.set(focus, focusAt(id, "edit"))
      })

    const saveEdit = Effect.gen(function* () {
      const value = yield* pending.get
      if (value === null) return
      yield* UiState.set(pending, null)
      yield* recorded(doc.commands.saved(value))
      yield* closeEdit(value.id)
    })

    const focusRegion = (id: string) =>
      Effect.gen(function* () {
        yield* UiState.set(focus, focusAt(id, "region"))
      })

    const onAdd = addForm.submit(({ heading, body }) =>
      Effect.gen(function* () {
        const clean = heading.trim()
        const list = yield* doc.select.sections.get
        const reason = problemFor(list, clean, null)
        yield* UiState.set(addProblem, reason)
        if (reason === null) {
          yield* recorded(doc.commands.added({ id: crypto.randomUUID(), heading: clean, body }))
          yield* addForm.reset
        }
      }),
    )

    const rowElements = yield* pipe(
      rows,
      Reactive.mapBy(
        (section: typeof RowView.Type) => section.id,
        SectionRow,
        (row) => ({
          row,
          focus,
          sections: doc.select.sections,
          pending,
          onEdit: (id: string) => UiState.set(editing, id),
          onMove: (input: { readonly id: string; readonly by: number }) =>
            recorded(doc.commands.moved(input)),
          onDelete: (id: string) => recorded(doc.commands.deleted({ id })),
          onSave: saveEdit,
          onClose: closeEdit,
        }),
      ),
    )

    return {
      rows,
      count,
      noUndo,
      noRedo,
      rowElements,
      addProblem,
      addHeading: addForm.field("heading"),
      addBody: addForm.field("body"),
      onAdd,
      onUndo: undo,
      onRedo: redo,
      onEdit: (id: string) => UiState.set(editing, id),
      onMove: (input: { readonly id: string; readonly by: number }) =>
        recorded(doc.commands.moved(input)),
      onDelete: (id: string) => recorded(doc.commands.deleted({ id })),
      onSave: saveEdit,
      onClose: closeEdit,
      onOutline: focusRegion,
    }
  })

export const Editor = compose(withEditor)((props) => (
  <div>
    <h1>Document</h1>
    <button type="button" disabled={props.noUndo} onClick={props.onUndo}>
      Undo
    </button>
    <button type="button" disabled={props.noRedo} onClick={props.onRedo}>
      Redo
    </button>
    <p role="status" aria-label="Section count">
      {props.count}
    </p>
    <nav aria-label="Outline">
      <ul>
        <For each={props.rows} by={(row) => row.id}>
          {(row) => (
            <li>
              <button
                type="button"
                onClick={Effect.flatMap(row.get, (now) => props.onOutline(now.id))}
              >
                {Reactive.map(row, (now) => now.heading)}
              </button>
            </li>
          )}
        </For>
      </ul>
    </nav>
    <main>
      {props.rowElements}
      <form aria-label="Add section" onSubmit={Events.prevent(props.onAdd)}>
        <Show when={Reactive.map(props.addProblem, (found) => found !== null)}>
          <p role="alert">{Reactive.map(props.addProblem, (found) => found ?? "")}</p>
        </Show>
        <label>
          Heading <input {...Form.text(props.addHeading)} />
        </label>
        <label>
          Body <textarea {...Form.text(props.addBody)} />
        </label>
        <button type="submit">Add section</button>
      </form>
    </main>
  </div>
))
