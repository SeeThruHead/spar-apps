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
  withEffectProps,
  withHandlers,
  withProps,
  withStore,
} from "spar"
import { DocStore, Listed } from "./Document.ts"
import { focusLater, withEditor } from "./editing.ts"

const FocusRequest = Schema.Struct({ id: Schema.Int, at: Schema.Int })

type FocusRequest = typeof FocusRequest.Type

const Move = Schema.Struct({ id: Schema.Int, delta: Schema.Int })

const withRoot = Effect.fnUntraced(function* () {
  const editing = yield* UiState.make("editing", Schema.Int, 0)
  const focus = yield* UiState.make("focus", FocusRequest, { id: 0, at: 0 })
  return { editing, focus }
})

const withRowHandles = Effect.fnUntraced(function* () {
  const region = yield* Handle.make
  const editButton = yield* Handle.make
  return { region, editButton }
})

const withAddForm = Effect.fnUntraced(function* () {
  const heading = yield* UiState.make("heading", Schema.String, "")
  const body = yield* UiState.make("body", Schema.String, "")
  const error = yield* UiState.make("error", Schema.String, "")
  return { heading, body, error }
})

const EditSection = compose(
  withProps({
    id: Schema.Int,
    section: Props.Reactive(Listed),
    editButton: Props.Handle,
    onClose: Props.Action,
  }),
  withEditor,
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const now = yield* props.section.get
      const heading = yield* UiState.make("heading", Schema.String, now.heading)
      const body = yield* UiState.make("body", Schema.String, now.body)
      const error = yield* UiState.make("error", Schema.String, "")
      const field = yield* Handle.make
      return { heading, body, error, field }
    }),
  ),
  withEffect((props: { readonly field: Handle.Handle }) =>
    Effect.andThen(Effect.yieldNow, Handle.focus(props.field)),
  ),
  withHandlers((props) => ({
    onHeading: (typed: string) => UiState.set(props.heading, typed),
    onBody: (typed: string) => UiState.set(props.body, typed),
    onSave: Effect.gen(function* () {
      const problem = yield* props.edit(props.id, yield* props.heading.get, yield* props.body.get)
      if (problem !== "") return [UiState.set(props.error, problem)]
      return [UiState.set(props.error, ""), props.onClose, focusLater(props.editButton)]
    }),
    onCancel: [props.onClose, focusLater(props.editButton)],
  })),
)((props) => (
  <form aria-label="Edit section" onSubmit={Events.prevent(props.onSave)}>
    <p>
      <label>
        Heading{" "}
        <input
          type="text"
          ref={props.field}
          value={props.heading}
          onInput={(event) => props.onHeading(event.currentTarget.value)}
        />
      </label>
    </p>
    <p>
      <label>
        Body{" "}
        <textarea
          value={props.body}
          onInput={(event) => props.onBody(event.currentTarget.value)}
        />
      </label>
    </p>
    <Show when={Reactive.map(props.error, (now) => now !== "")}>
      <p role="alert">{props.error}</p>
    </Show>
    <p>
      <button type="submit">Save</button>{" "}
      <button type="button" onClick={props.onCancel}>
        Cancel
      </button>
    </p>
  </form>
))

const SectionRow = compose(
  withProps({
    id: Schema.Int,
    section: Props.Reactive(Listed),
    openId: Props.Reactive(Schema.Int),
    focus: Props.Reactive(FocusRequest),
    onEdit: Props.Callback(Schema.Int),
    onClose: Props.Action,
    onMove: Props.Callback(Move),
    onRemove: Props.Callback(Schema.Int),
  }),
  withRowHandles,
  withEffect((props: {
    readonly id: number
    readonly focus: Reactive.Reactive<FocusRequest>
    readonly region: Handle.Handle
  }) =>
    Stream.runForEach(
      Stream.filter(props.focus.changes, (request) => request.id === props.id),
      () => Handle.focus(props.region),
    ),
  ),
  withHandlers((props) => ({
    onEditClick: props.onEdit(props.id),
    onMoveUp: props.onMove({ id: props.id, delta: -1 }),
    onMoveDown: props.onMove({ id: props.id, delta: 1 }),
    onDeleteClick: props.onRemove(props.id),
  })),
)((props) => (
  <section
    role="region"
    aria-label={Reactive.map(props.section, (now) => now.heading)}
    tabIndex={-1}
    ref={props.region}
  >
    <Show when={Reactive.map(props.openId, (open) => open !== props.id)}>
      <div>
        <h2>{Reactive.map(props.section, (now) => now.heading)}</h2>
        <p>{Reactive.map(props.section, (now) => now.body)}</p>
        <p>
          <button type="button" ref={props.editButton} onClick={props.onEditClick}>
            {Reactive.map(props.section, (now) => `Edit ${now.heading}`)}
          </button>{" "}
          <button
            type="button"
            disabled={Reactive.map(props.section, (now) => now.first)}
            onClick={props.onMoveUp}
          >
            {Reactive.map(props.section, (now) => `Move ${now.heading} up`)}
          </button>{" "}
          <button
            type="button"
            disabled={Reactive.map(props.section, (now) => now.last)}
            onClick={props.onMoveDown}
          >
            {Reactive.map(props.section, (now) => `Move ${now.heading} down`)}
          </button>{" "}
          <button type="button" onClick={props.onDeleteClick}>
            {Reactive.map(props.section, (now) => `Delete ${now.heading}`)}
          </button>
        </p>
      </div>
    </Show>
    <Show when={Reactive.map(props.openId, (open) => open === props.id)}>
      <EditSection
        id={props.id}
        section={props.section}
        editButton={props.editButton}
        onClose={props.onClose}
      />
    </Show>
  </section>
))

const AddSection = compose(
  withProps({}),
  withEditor,
  withAddForm,
  withHandlers((props) => ({
    onHeading: (typed: string) => UiState.set(props.heading, typed),
    onBody: (typed: string) => UiState.set(props.body, typed),
    onSubmit: Effect.gen(function* () {
      const problem = yield* props.add(yield* props.heading.get, yield* props.body.get)
      if (problem !== "") return [UiState.set(props.error, problem)]
      return [
        UiState.set(props.error, ""),
        UiState.set(props.heading, ""),
        UiState.set(props.body, ""),
      ]
    }),
  })),
)((props) => (
  <form aria-label="Add section" onSubmit={Events.prevent(props.onSubmit)}>
    <p>
      <label>
        Heading{" "}
        <input
          type="text"
          value={props.heading}
          onInput={(event) => props.onHeading(event.currentTarget.value)}
        />
      </label>
    </p>
    <p>
      <label>
        Body{" "}
        <textarea
          value={props.body}
          onInput={(event) => props.onBody(event.currentTarget.value)}
        />
      </label>
    </p>
    <Show when={Reactive.map(props.error, (now) => now !== "")}>
      <p role="alert">{props.error}</p>
    </Show>
    <p>
      <button type="submit">Add section</button>
    </p>
  </form>
))

export const Editor = compose(
  withStore(DocStore, (store) => ({
    count: store.select.count,
    rows: store.select.rows,
  })),
  withRoot,
  withEditor,
  withHandlers((props) => ({
    onEdit: (id: number) => UiState.set(props.editing, id),
    onClose: UiState.set(props.editing, 0),
    focusSection: (id: number) =>
      UiState.update(props.focus, (now) => ({ id, at: now.at + 1 })),
    onUndo: [UiState.set(props.editing, 0), props.undo],
    onRedo: [UiState.set(props.editing, 0), props.redo],
  })),
)((props) => (
  <div class="editor">
    <h1>Document</h1>
    <div class="toolbar">
      <button
        type="button"
        disabled={Reactive.map(props.canUndo, (can) => !can)}
        onClick={props.onUndo}
      >
        Undo
      </button>{" "}
      <button
        type="button"
        disabled={Reactive.map(props.canRedo, (can) => !can)}
        onClick={props.onRedo}
      >
        Redo
      </button>{" "}
      <p role="status" aria-label="Section count">
        {props.count}
      </p>
    </div>
    <nav aria-label="Outline">
      <ul>
        <For each={props.rows} by={(row) => row.id}>
          {(row, key) => (
            <li>
              <button type="button" onClick={props.focusSection(key)}>
                {Reactive.map(row, (now) => now.heading)}
              </button>
            </li>
          )}
        </For>
      </ul>
    </nav>
    <main>
      <For each={props.rows} by={(row) => row.id}>
        {(row, key) => (
          <SectionRow
            id={key}
            section={row}
            openId={props.editing}
            focus={props.focus}
            onEdit={props.onEdit}
            onClose={props.onClose}
            onMove={props.move}
            onRemove={props.remove}
          />
        )}
      </For>
      <AddSection />
    </main>
  </div>
))
