import { Effect, Schema, Stream } from "effect"
import {
  Events,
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
import { Section } from "./Model.ts"
import { focusSoon, makeOps } from "./Ops.ts"
import { ViewStore } from "./ViewStore.ts"

const withItem = (props: { readonly section: Reactive.Reactive<Section> }) =>
  Effect.gen(function* () {
    const ops = yield* makeOps
    const doc = yield* DocStore
    const view = yield* ViewStore
    const region = yield* Handle.make
    const headingField = yield* Handle.make
    const editButton = yield* Handle.make
    const start = yield* props.section.get
    const id = start.id
    const headingDraft = yield* UiState.make("heading", Schema.String, start.heading)
    const bodyDraft = yield* UiState.make("body", Schema.String, start.body)
    const error = yield* UiState.make("error", Schema.String, "")

    const onEdit = Effect.gen(function* () {
      const now = yield* props.section.get
      yield* UiState.set(headingDraft, now.heading)
      yield* UiState.set(bodyDraft, now.body)
      yield* UiState.set(error, "")
      yield* ops.open(id)
      yield* focusSoon(headingField)
    })

    const onSave = Effect.gen(function* () {
      const heading = yield* headingDraft.get
      const body = yield* bodyDraft.get
      const problem = yield* ops.save(id, heading, body)
      if (problem !== null) {
        yield* UiState.set(error, problem)
        return
      }
      yield* UiState.set(error, "")
      yield* ops.close()
      yield* focusSoon(editButton)
    })

    const onCancel = Effect.gen(function* () {
      yield* ops.close()
      yield* focusSoon(editButton)
    })

    return {
      id,
      region,
      headingField,
      editButton,
      headingDraft,
      bodyDraft,
      error,
      hasError: Reactive.map(error, (message) => message !== ""),
      heading: Reactive.map(props.section, (now) => now.heading),
      body: Reactive.map(props.section, (now) => now.body),
      editLabel: Reactive.map(props.section, (now) => `Edit ${now.heading}`),
      upLabel: Reactive.map(props.section, (now) => `Move ${now.heading} up`),
      downLabel: Reactive.map(props.section, (now) => `Move ${now.heading} down`),
      deleteLabel: Reactive.map(props.section, (now) => `Delete ${now.heading}`),
      isEditing: Reactive.map(view.select.open, (open) => open === id),
      notEditing: Reactive.map(view.select.open, (open) => open !== id),
      isFirst: Reactive.map(doc.select.sections, (all) => all[0]?.id === id),
      isLast: Reactive.map(doc.select.sections, (all) => all[all.length - 1]?.id === id),
      focusTarget: view.select.focus,
      onFocused: view.commands.focusCleared(),
      onEdit,
      onSave,
      onCancel,
      onUp: ops.move(id, -1),
      onDown: ops.move(id, 1),
      onDelete: ops.remove(id),
      onHeadingInput: (value: string) => UiState.set(headingDraft, value),
      onBodyInput: (value: string) => UiState.set(bodyDraft, value),
    }
  })

export const SectionItem = compose(
  withProps({ section: Props.Reactive(Section) }),
  withItem,
  withEffect(
    (props: {
      readonly id: string
      readonly region: Handle.Handle
      readonly focusTarget: Reactive.Reactive<string | null>
      readonly onFocused: Effect.Effect<void>
    }) =>
      Stream.runForEach(props.focusTarget.changes, (target) =>
        target === props.id
          ? Effect.ignore(Effect.andThen(Handle.focus(props.region), props.onFocused))
          : Effect.void,
      ),
  ),
)((props) => (
  <section role="region" aria-label={props.heading} tabIndex={-1} ref={props.region}>
    <Show when={props.notEditing}>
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
    <Show when={props.isEditing}>
      <form aria-label="Edit section" onSubmit={Events.prevent(props.onSave)}>
        <label>
          Heading
          <input
            type="text"
            ref={props.headingField}
            value={props.headingDraft}
            onInput={(event) => props.onHeadingInput(event.currentTarget.value)}
          />
        </label>
        <label>
          Body
          <textarea
            value={props.bodyDraft}
            onInput={(event) => props.onBodyInput(event.currentTarget.value)}
          />
        </label>
        <Show when={props.hasError}>
          <p role="alert">{props.error}</p>
        </Show>
        <button type="submit">Save</button>
        <button type="button" onClick={props.onCancel}>
          Cancel
        </button>
      </form>
    </Show>
  </section>
))
