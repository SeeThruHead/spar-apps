import { Effect, Schema, pipe } from "effect"
import {
  For,
  Reactive,
  UiState,
  compose,
  withEffect,
  withEffectProps,
  withHandlers,
  withStore,
  withUiState,
} from "spar"
import { AddForm } from "./AddForm.tsx"
import { DocumentStore, EditingId, FocusRequest, Section } from "./DocumentStore.ts"
import { SectionRow } from "./SectionRow.tsx"

export const DocumentPage = compose(
  withStore(DocumentStore, (doc) => ({
    sections: doc.select.sections,
    canUndo: doc.select.canUndo,
    canRedo: doc.select.canRedo,
  })),
  withUiState("editing", EditingId, null),
  withUiState("restore", EditingId, null),
  withUiState("addGen", Schema.Int, 0),
  withUiState("focusRequest", FocusRequest, null),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const doc = yield* Effect.service(DocumentStore)
      const leaveEdit = Effect.gen(function* () {
        yield* UiState.set(props.editing, null)
        yield* UiState.set(props.restore, null)
      })
      const rows = yield* pipe(
        props.sections,
        Reactive.mapBy(
          (section: typeof Section.Type) => section.id,
          SectionRow,
          (section, id) => ({
            id,
            section,
            sections: props.sections,
            editing: props.editing,
            restore: props.restore,
            focusRequest: props.focusRequest,
          }),
        ),
      )
      return {
        rows,
        onUndo: Effect.gen(function* () {
          yield* leaveEdit
          yield* doc.commands.undone()
        }),
        onRedo: Effect.gen(function* () {
          yield* leaveEdit
          yield* doc.commands.redone()
        }),
        clearHistory: Effect.gen(function* () {
          yield* doc.commands.historyCleared()
        }),
      }
    }),
  ),
  withHandlers((props) => ({
    addSlots: Reactive.map(props.addGen, (gen) => [gen]),
  })),
  withEffect((props) => props.clearHistory),
)((props) => (
  <div>
    <h1>Document</h1>
    <div>
      <button
        type="button"
        disabled={Reactive.map(props.canUndo, (can) => !can)}
        onClick={props.onUndo}
      >
        Undo
      </button>
      <button
        type="button"
        disabled={Reactive.map(props.canRedo, (can) => !can)}
        onClick={props.onRedo}
      >
        Redo
      </button>
      <p role="status" aria-label="Section count">
        {Reactive.map(props.sections, (all) => `${all.length}`)}
      </p>
    </div>
    <nav aria-label="Outline">
      <ul>
        <For each={props.sections} by={(section) => section.id}>
          {(section, id) => (
            <li>
              <button
                type="button"
                onClick={UiState.update(props.focusRequest, (current) => ({
                  id,
                  n: current === null ? 1 : current.n + 1,
                }))}
              >
                {Reactive.map(section, (now) => now.heading)}
              </button>
            </li>
          )}
        </For>
      </ul>
    </nav>
    <main>
      {props.rows}
      <For each={props.addSlots} by={(slot) => String(slot)}>
        {() => <AddForm addGen={props.addGen} sections={props.sections} />}
      </For>
    </main>
  </div>
))
