import { Effect, Schema } from "effect"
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
  withUiState,
} from "spar"
import { DocStore, Row, problemOf, rowsOf } from "./Document.ts"

const sectionDomId = (id: string): string => `section-${id}`

const focusSection = (id: string): void => {
  document.getElementById(sectionDomId(id))?.focus()
}

const OutlineItem = compose(
  withProps({ row: Props.Reactive(Row) }),
  withHandlers((props) => ({
    onPick: Effect.gen(function* () {
      const now = yield* props.row.get
      yield* Effect.sync(() => {
        focusSection(now.id)
      })
    }),
  })),
)((props) => (
  <button type="button" onClick={props.onPick}>
    {Reactive.map(props.row, (now) => now.heading)}
  </button>
))

const SectionRow = compose(
  withProps({
    row: Props.Reactive(Row),
    editing: Props.State(Schema.String),
  }),
  withStore(DocStore, (store) => ({
    sections: store.select.sections,
    saved: store.commands.saved,
    moved: store.commands.moved,
    deleted: store.commands.deleted,
  })),
  withUiState("draftHeading", Schema.String, ""),
  withUiState("draftBody", Schema.String, ""),
  withUiState("error", Schema.String, ""),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const headingField = yield* Handle.make
      const editButton = yield* Handle.make
      const pair = yield* Reactive.zip(props.row, props.editing)
      return {
        headingField,
        editButton,
        isEditing: Reactive.map(pair, ([now, id]) => now.id === id),
      }
    }),
  ),
  withHandlers((props) => ({
    onDraftHeading: (typed: string) => UiState.set(props.draftHeading, typed),
    onDraftBody: (typed: string) => UiState.set(props.draftBody, typed),
    onEdit: Effect.gen(function* () {
      const now = yield* props.row.get
      yield* UiState.set(props.draftHeading, now.heading)
      yield* UiState.set(props.draftBody, now.body)
      yield* UiState.set(props.error, "")
      yield* UiState.set(props.editing, now.id)
      yield* Effect.sleep("1 millis")
      yield* Handle.focus(props.headingField)
    }),
    onSave: Effect.gen(function* () {
      const now = yield* props.row.get
      const heading = (yield* props.draftHeading.get).trim()
      const problem = problemOf(yield* props.sections.get, heading, now.id)
      if (problem !== "") {
        yield* UiState.set(props.error, problem)
        return
      }
      const body = yield* props.draftBody.get
      yield* props.saved({ id: now.id, heading, body })
      yield* UiState.set(props.editing, "")
      yield* Effect.sleep("1 millis")
      yield* Handle.focus(props.editButton)
    }),
    onCancel: Effect.gen(function* () {
      yield* UiState.set(props.editing, "")
      yield* Effect.sleep("1 millis")
      yield* Handle.focus(props.editButton)
    }),
    onMoveUp: Effect.gen(function* () {
      const now = yield* props.row.get
      yield* props.moved({ id: now.id, by: -1 })
    }),
    onMoveDown: Effect.gen(function* () {
      const now = yield* props.row.get
      yield* props.moved({ id: now.id, by: 1 })
    }),
    onDelete: Effect.gen(function* () {
      const now = yield* props.row.get
      yield* props.deleted({ id: now.id })
    }),
  })),
)((props) => (
  <section
    role="region"
    aria-label={Reactive.map(props.row, (now) => now.heading)}
    id={Reactive.map(props.row, (now) => sectionDomId(now.id))}
    tabIndex={-1}
  >
    <Show when={Reactive.map(props.isEditing, (on) => !on)}>
      <div>
        <h2>{Reactive.map(props.row, (now) => now.heading)}</h2>
        <p>{Reactive.map(props.row, (now) => now.body)}</p>
        <p>
          <button type="button" ref={props.editButton} onClick={props.onEdit}>
            {Reactive.map(props.row, (now) => `Edit ${now.heading}`)}
          </button>{" "}
          <button
            type="button"
            disabled={Reactive.map(props.row, (now) => now.first)}
            onClick={props.onMoveUp}
          >
            {Reactive.map(props.row, (now) => `Move ${now.heading} up`)}
          </button>{" "}
          <button
            type="button"
            disabled={Reactive.map(props.row, (now) => now.last)}
            onClick={props.onMoveDown}
          >
            {Reactive.map(props.row, (now) => `Move ${now.heading} down`)}
          </button>{" "}
          <button type="button" onClick={props.onDelete}>
            {Reactive.map(props.row, (now) => `Delete ${now.heading}`)}
          </button>
        </p>
      </div>
    </Show>
    <Show when={props.isEditing}>
      <form aria-label="Edit section" onSubmit={Events.prevent(props.onSave)}>
        <label>
          Heading{" "}
          <input
            type="text"
            ref={props.headingField}
            value={props.draftHeading}
            onInput={(event) => props.onDraftHeading(event.currentTarget.value)}
          />
        </label>
        <label>
          Body{" "}
          <textarea
            value={props.draftBody}
            onInput={(event) => props.onDraftBody(event.currentTarget.value)}
          />
        </label>
        <Show when={Reactive.map(props.error, (text) => text !== "")}>
          <p role="alert">{props.error}</p>
        </Show>
        <p>
          <button type="submit">Save</button>{" "}
          <button type="button" onClick={props.onCancel}>
            Cancel
          </button>
        </p>
      </form>
    </Show>
  </section>
))

export const Editor = compose(
  withStore(DocStore, (store) => ({
    rows: Reactive.map(store.select.sections, rowsOf),
    count: store.select.count,
    canUndo: store.select.canUndo,
    canRedo: store.select.canRedo,
    cleared: store.commands.historyCleared(),
  })),
  withEffect((props) => props.cleared),
  withUiState("editing", Schema.String, ""),
  withUiState("newHeading", Schema.String, ""),
  withUiState("newBody", Schema.String, ""),
  withUiState("addError", Schema.String, ""),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const store = yield* DocStore
      return {
        onAdd: Effect.gen(function* () {
          const heading = (yield* props.newHeading.get).trim()
          const problem = problemOf(yield* store.select.sections.get, heading, "")
          if (problem !== "") {
            yield* UiState.set(props.addError, problem)
            return
          }
          const body = yield* props.newBody.get
          yield* store.commands.added({ heading, body })
          yield* UiState.set(props.newHeading, "")
          yield* UiState.set(props.newBody, "")
          yield* UiState.set(props.addError, "")
        }),
        onUndo: Effect.gen(function* () {
          yield* store.commands.undone()
          yield* UiState.set(props.editing, "")
        }),
        onRedo: Effect.gen(function* () {
          yield* store.commands.redone()
          yield* UiState.set(props.editing, "")
        }),
        onNewHeading: (typed: string) => UiState.set(props.newHeading, typed),
        onNewBody: (typed: string) => UiState.set(props.newBody, typed),
      }
    }),
  ),
)((props) => (
  <div class="editor">
    <header>
      <h1>Document</h1>
      <p>
        <button type="button" disabled={Reactive.map(props.canUndo, (can) => !can)} onClick={props.onUndo}>
          Undo
        </button>{" "}
        <button type="button" disabled={Reactive.map(props.canRedo, (can) => !can)} onClick={props.onRedo}>
          Redo
        </button>
      </p>
      <p role="status" aria-label="Section count">
        {props.count}
      </p>
    </header>
    <nav aria-label="Outline">
      <ul>
        <For each={props.rows} by={(row) => row.id}>
          {(row) => (
            <li>
              <OutlineItem row={row} />
            </li>
          )}
        </For>
      </ul>
    </nav>
    <main>
      <For each={props.rows} by={(row) => row.id}>
        {(row) => <SectionRow row={row} editing={props.editing} />}
      </For>
      <form aria-label="Add section" onSubmit={Events.prevent(props.onAdd)}>
        <label>
          Heading{" "}
          <input
            type="text"
            value={props.newHeading}
            onInput={(event) => props.onNewHeading(event.currentTarget.value)}
          />
        </label>
        <Show when={Reactive.map(props.addError, (text) => text !== "")}>
          <p role="alert">{props.addError}</p>
        </Show>
        <label>
          Body{" "}
          <textarea
            value={props.newBody}
            onInput={(event) => props.onNewBody(event.currentTarget.value)}
          />
        </label>
        <p>
          <button type="submit">Add section</button>
        </p>
      </form>
    </main>
  </div>
))
