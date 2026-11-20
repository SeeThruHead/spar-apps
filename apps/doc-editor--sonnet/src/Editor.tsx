import { Effect } from "effect"
import { For, Props, Reactive, compose, withProps } from "spar"
import { AddForm } from "./AddForm.tsx"
import { DocStore } from "./DocStore.ts"
import { HistoryStore } from "./HistoryStore.ts"
import { Section } from "./Model.ts"
import { makeOps } from "./Ops.ts"
import { SectionItem } from "./SectionItem.tsx"
import { ViewStore } from "./ViewStore.ts"

const withOutlineItem = (props: { readonly section: Reactive.Reactive<Section> }) =>
  Effect.gen(function* () {
    const view = yield* ViewStore
    const start = yield* props.section.get

    return {
      heading: Reactive.map(props.section, (now) => now.heading),
      onJump: view.commands.focusRequested(start.id),
    }
  })

const OutlineItem = compose(
  withProps({ section: Props.Reactive(Section) }),
  withOutlineItem,
)((props) => (
  <li>
    <button type="button" onClick={props.onJump}>
      {props.heading}
    </button>
  </li>
))

const withEditor = () =>
  Effect.gen(function* () {
    const ops = yield* makeOps
    const doc = yield* DocStore
    const history = yield* HistoryStore

    return {
      sections: doc.select.sections,
      count: Reactive.map(doc.select.sections, (all) => all.length),
      undoDisabled: Reactive.map(history.select.canUndo, (can) => !can),
      redoDisabled: Reactive.map(history.select.canRedo, (can) => !can),
      onUndo: ops.undo,
      onRedo: ops.redo,
    }
  })

export const Editor = compose(withEditor)((props) => (
  <div class="editor">
    <h1>Document</h1>
    <div class="toolbar">
      <button type="button" disabled={props.undoDisabled} onClick={props.onUndo}>
        Undo
      </button>
      <button type="button" disabled={props.redoDisabled} onClick={props.onRedo}>
        Redo
      </button>
      <span role="status" aria-label="Section count">
        {props.count}
      </span>
    </div>
    <nav aria-label="Outline">
      <ul>
        <For each={props.sections} by={(section) => section.id}>
          {(section) => <OutlineItem section={section} />}
        </For>
      </ul>
    </nav>
    <main>
      <For each={props.sections} by={(section) => section.id}>
        {(section) => <SectionItem section={section} />}
      </For>
      <AddForm />
    </main>
  </div>
))
