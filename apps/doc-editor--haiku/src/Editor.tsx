import { Effect, Schema } from "effect"
import { Events, For, Reactive, Show, UiState, compose, withProps, withUiState } from "spar"
import { DocStore, HistoryStore, headingProblem } from "./Document.ts"

const focusById = (id: string) =>
  Effect.sync(() => {
    document.getElementById(id)?.focus()
  })

export const Editor = compose(
  withProps({}),
  withUiState("editing", Schema.NullOr(Schema.Int), null),
  withUiState("draftHeading", Schema.String, ""),
  withUiState("draftBody", Schema.String, ""),
  withUiState("editAlert", Schema.String, ""),
  withUiState("newHeading", Schema.String, ""),
  withUiState("newBody", Schema.String, ""),
  withUiState("newAlert", Schema.String, ""),
  Effect.fnUntraced(function* (props) {
    const doc = yield* DocStore
    const history = yield* HistoryStore

    const pair = yield* Reactive.zip(doc.select.sections, props.editing)
    const rows = Reactive.map(pair, ([sections, editingId]) =>
      sections.map((section, index) => ({
        id: section.id,
        heading: section.heading,
        body: section.body,
        first: index === 0,
        last: index === sections.length - 1,
        editing: editingId === section.id,
      })),
    )

    const changing = (change: Effect.Effect<void>) =>
      Effect.gen(function* () {
        const sections = (yield* doc.state.get).sections
        yield* history.commands.recorded(sections)
        yield* change
      })

    const add = Effect.gen(function* () {
      const heading = yield* props.newHeading.get
      const body = yield* props.newBody.get
      const sections = (yield* doc.state.get).sections
      const problem = headingProblem(sections, heading, null)
      if (problem !== null) {
        yield* UiState.set(props.newAlert, problem)
        return
      }
      yield* history.commands.recorded(sections)
      yield* doc.commands.added({ heading: heading.trim(), body })
      yield* UiState.set(props.newHeading, "")
      yield* UiState.set(props.newBody, "")
      yield* UiState.set(props.newAlert, "")
    })

    const startEdit = (id: number) =>
      Effect.gen(function* () {
        const found = (yield* doc.state.get).sections.find((section) => section.id === id)
        if (found === undefined) return
        yield* UiState.set(props.editing, id)
        yield* UiState.set(props.draftHeading, found.heading)
        yield* UiState.set(props.draftBody, found.body)
        yield* UiState.set(props.editAlert, "")
        yield* Effect.yieldNow
        yield* focusById("edit-heading")
      })

    const saveEdit = (id: number) =>
      Effect.gen(function* () {
        const sections = (yield* doc.state.get).sections
        const found = sections.find((section) => section.id === id)
        if (found === undefined) return
        const typed = yield* props.draftHeading.get
        const body = yield* props.draftBody.get
        const problem = headingProblem(sections, typed, id)
        if (problem !== null) {
          yield* UiState.set(props.editAlert, problem)
          return
        }
        const heading = typed.trim()
        if (heading !== found.heading || body !== found.body) {
          yield* history.commands.recorded(sections)
          yield* doc.commands.saved({ id, heading, body })
        }
        yield* UiState.set(props.editing, null)
        yield* UiState.set(props.editAlert, "")
        yield* Effect.yieldNow
        yield* focusById(`edit-button-${id}`)
      })

    const cancelEdit = Effect.gen(function* () {
      const editingId = yield* props.editing.get
      yield* UiState.set(props.editing, null)
      yield* UiState.set(props.editAlert, "")
      if (editingId !== null) {
        yield* Effect.yieldNow
        yield* focusById(`edit-button-${editingId}`)
      }
    })

    const remove = (id: number) =>
      Effect.gen(function* () {
        const editingId = yield* props.editing.get
        if (editingId === id) yield* UiState.set(props.editing, null)
        yield* changing(doc.commands.deleted(id))
      })

    const undo = Effect.gen(function* () {
      const last = (yield* history.state.get).past.at(-1)
      if (last === undefined) return
      const current = (yield* doc.state.get).sections
      yield* UiState.set(props.editing, null)
      yield* UiState.set(props.editAlert, "")
      yield* history.commands.undone(current)
      yield* doc.commands.restored(last)
    })

    const redo = Effect.gen(function* () {
      const next = (yield* history.state.get).future.at(0)
      if (next === undefined) return
      const current = (yield* doc.state.get).sections
      yield* UiState.set(props.editing, null)
      yield* UiState.set(props.editAlert, "")
      yield* history.commands.redone(current)
      yield* doc.commands.restored(next)
    })

    const focusSection = (id: number) => focusById(`section-${id}`)

    return {
      rows,
      count: doc.select.count,
      cannotUndo: Reactive.map(history.select.canUndo, (can) => !can),
      cannotRedo: Reactive.map(history.select.canRedo, (can) => !can),
      newHeading: props.newHeading,
      newBody: props.newBody,
      newAlert: props.newAlert,
      showNewAlert: Reactive.map(props.newAlert, (message) => message !== ""),
      draftHeading: props.draftHeading,
      draftBody: props.draftBody,
      editAlert: props.editAlert,
      showEditAlert: Reactive.map(props.editAlert, (message) => message !== ""),
      onNewHeading: (text: string) => UiState.set(props.newHeading, text),
      onNewBody: (text: string) => UiState.set(props.newBody, text),
      onDraftHeading: (text: string) => UiState.set(props.draftHeading, text),
      onDraftBody: (text: string) => UiState.set(props.draftBody, text),
      onAdd: add,
      onEdit: startEdit,
      onSave: saveEdit,
      onCancel: cancelEdit,
      onMoveUp: (id: number) => changing(doc.commands.movedUp(id)),
      onMoveDown: (id: number) => changing(doc.commands.movedDown(id)),
      onDelete: remove,
      onUndo: undo,
      onRedo: redo,
      onOutline: focusSection,
    }
  }),
)((props) => (
  <div class="editor">
    <h1>Document</h1>
    <p>
      <button type="button" disabled={props.cannotUndo} onClick={props.onUndo}>
        Undo
      </button>{" "}
      <button type="button" disabled={props.cannotRedo} onClick={props.onRedo}>
        Redo
      </button>
    </p>
    <p role="status" aria-label="Section count">
      {props.count}
    </p>
    <nav aria-label="Outline">
      <ul>
        <For each={props.rows} by={(row) => row.id}>
          {(row, key) => (
            <li>
              <button type="button" onClick={props.onOutline(key)}>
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
          <section
            id={`section-${key}`}
            role="region"
            tabIndex={-1}
            aria-label={Reactive.map(row, (now) => now.heading)}
          >
            <Show when={Reactive.map(row, (now) => !now.editing)}>
              <div>
                <h2>{Reactive.map(row, (now) => now.heading)}</h2>
                <p>{Reactive.map(row, (now) => now.body)}</p>
                <p>
                  <button
                    type="button"
                    id={`edit-button-${key}`}
                    onClick={props.onEdit(key)}
                  >
                    {Reactive.map(row, (now) => `Edit ${now.heading}`)}
                  </button>{" "}
                  <button
                    type="button"
                    disabled={Reactive.map(row, (now) => now.first)}
                    onClick={props.onMoveUp(key)}
                  >
                    {Reactive.map(row, (now) => `Move ${now.heading} up`)}
                  </button>{" "}
                  <button
                    type="button"
                    disabled={Reactive.map(row, (now) => now.last)}
                    onClick={props.onMoveDown(key)}
                  >
                    {Reactive.map(row, (now) => `Move ${now.heading} down`)}
                  </button>{" "}
                  <button type="button" onClick={props.onDelete(key)}>
                    {Reactive.map(row, (now) => `Delete ${now.heading}`)}
                  </button>
                </p>
              </div>
            </Show>
            <Show when={Reactive.map(row, (now) => now.editing)}>
              <form aria-label="Edit section" onSubmit={Events.prevent(props.onSave(key))}>
                <p>
                  <label>
                    Heading{" "}
                    <input
                      id="edit-heading"
                      type="text"
                      value={props.draftHeading}
                      onInput={(event) => props.onDraftHeading(event.currentTarget.value)}
                    />
                  </label>
                </p>
                <p>
                  <label>
                    Body{" "}
                    <textarea
                      value={props.draftBody}
                      onInput={(event) => props.onDraftBody(event.currentTarget.value)}
                    />
                  </label>
                </p>
                <Show when={props.showEditAlert}>
                  <p role="alert">{props.editAlert}</p>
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
        )}
      </For>
      <form aria-label="Add section" onSubmit={Events.prevent(props.onAdd)}>
        <p>
          <label>
            Heading{" "}
            <input
              type="text"
              value={props.newHeading}
              onInput={(event) => props.onNewHeading(event.currentTarget.value)}
            />
          </label>
        </p>
        <p>
          <label>
            Body{" "}
            <textarea
              value={props.newBody}
              onInput={(event) => props.onNewBody(event.currentTarget.value)}
            />
          </label>
        </p>
        <Show when={props.showNewAlert}>
          <p role="alert">{props.newAlert}</p>
        </Show>
        <p>
          <button type="submit">Add section</button>
        </p>
      </form>
    </main>
  </div>
))
