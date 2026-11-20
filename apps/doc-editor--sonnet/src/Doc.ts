import { Effect, Schema, Stream, pipe } from "effect"
import { Handle, Props, Reactive, View } from "spar"
import { DocStore } from "./DocStore.ts"
import type { Section } from "./domain.ts"
import {
  AddFormView,
  AlertView,
  DocumentView,
  EditFormView,
  OutlineItemView,
  SectionBodyView,
  SectionRowView,
} from "./DocView.tsx"
import { SavedStore } from "./SavedStore.ts"

const Alert = View.taking({ message: Props.Reactive(Schema.String) }, ({ message }) =>
  Effect.succeed({ message }),
)(AlertView)

const present = (message: string): boolean => message !== ""

const OutlineItem = View.taking(
  { id: Schema.String, heading: Props.Reactive(Schema.String) },
  Effect.fnUntraced(function* ({ id, heading }) {
    const store = yield* DocStore

    return { heading, onJump: store.commands.regionFocusRequested(Number(id)) }
  }),
)(OutlineItemView)

const SectionBody = View.taking(
  {
    id: Schema.Int,
    heading: Props.Reactive(Schema.String),
    body: Props.Reactive(Schema.String),
    first: Props.Reactive(Schema.Boolean),
    last: Props.Reactive(Schema.Boolean),
  },
  Effect.fnUntraced(function* ({ id, heading, body, first, last }) {
    const store = yield* DocStore
    const editRef = yield* Handle.make

    yield* Effect.forkScoped(
      Stream.runForEach(
        Stream.filter(store.select.focusEdit.changes, (target) => target === id),
        () =>
          Effect.sleep("0 millis").pipe(
            Effect.andThen(Handle.focus(editRef)),
            Effect.andThen(store.commands.editFocusCleared()),
          ),
      ),
    )

    return {
      heading,
      body,
      first,
      last,
      editLabel: Reactive.map(heading, (now) => `Edit ${now}`),
      upLabel: Reactive.map(heading, (now) => `Move ${now} up`),
      downLabel: Reactive.map(heading, (now) => `Move ${now} down`),
      deleteLabel: Reactive.map(heading, (now) => `Delete ${now}`),
      editRef,
      onEdit: store.commands.editStarted(id),
      onUp: store.commands.moved({ id, by: -1 }),
      onDown: store.commands.moved({ id, by: 1 }),
      onDelete: store.commands.deleted(id),
    }
  }),
)(SectionBodyView)

const EditForm = View.taking(
  { id: Schema.Int },
  Effect.fnUntraced(function* ({ id }) {
    const store = yield* DocStore
    const headingRef = yield* Handle.make

    yield* Effect.forkScoped(
      Effect.sleep("0 millis").pipe(Effect.andThen(Handle.focus(headingRef))),
    )

    return {
      suffix: String(id),
      heading: store.select.editHeading,
      body: store.select.editBody,
      error: yield* pipe(
        Reactive.map(store.select.editError, present),
        Reactive.when(Alert, { message: store.select.editError }),
      ),
      headingRef,
      onHeading: store.commands.editHeadingTyped,
      onBody: store.commands.editBodyTyped,
      onSave: store.commands.editSaved(),
      onCancel: store.commands.editCancelled(),
    }
  }),
)(EditFormView)

const SectionRow = View.taking(
  {
    id: Schema.String,
    heading: Props.Reactive(Schema.String),
    body: Props.Reactive(Schema.String),
    first: Props.Reactive(Schema.Boolean),
    last: Props.Reactive(Schema.Boolean),
  },
  Effect.fnUntraced(function* ({ id, heading, body, first, last }) {
    const store = yield* DocStore
    const region = yield* Handle.make
    const key = Number(id)

    yield* Effect.forkScoped(
      Stream.runForEach(
        Stream.filter(store.select.focusRegion.changes, (target) => target === key),
        () => Handle.focus(region).pipe(Effect.andThen(store.commands.regionFocusCleared())),
      ),
    )

    return {
      heading,
      region,
      content: yield* pipe(
        Reactive.map(store.select.editingId, (current) => current !== key),
        Reactive.when(SectionBody, { id: key, heading, body, first, last }),
      ),
      editor: yield* pipe(
        Reactive.map(store.select.editingId, (current) => current === key),
        Reactive.when(EditForm, { id: key }),
      ),
    }
  }),
)(SectionRowView)

const AddForm = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* DocStore

    return {
      heading: store.select.addHeading,
      body: store.select.addBody,
      error: yield* pipe(
        Reactive.map(store.select.addError, present),
        Reactive.when(Alert, { message: store.select.addError }),
      ),
      onHeading: store.commands.addHeadingTyped,
      onBody: store.commands.addBodyTyped,
      onSubmit: store.commands.added(),
    }
  }),
)(AddFormView)

export const Doc = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* DocStore
    const saved = yield* SavedStore
    const kept = yield* saved.select.sections.get

    yield* store.commands.loaded(kept)

    return {
      count: store.select.count,
      undoDisabled: Reactive.map(store.select.canUndo, (can) => !can),
      redoDisabled: Reactive.map(store.select.canRedo, (can) => !can),
      onUndo: store.commands.undone(),
      onRedo: store.commands.redone(),
      outline: yield* pipe(
        store.select.sections,
        Reactive.mapBy(
          (section: Section) => String(section.id),
          OutlineItem,
          (section, id) => ({ id, heading: Reactive.map(section, (now) => now.heading) }),
        ),
      ),
      sections: yield* pipe(
        store.select.sections,
        Reactive.mapBy(
          (section: Section) => String(section.id),
          SectionRow,
          (section, id) => ({
            id,
            heading: Reactive.map(section, (now) => now.heading),
            body: Reactive.map(section, (now) => now.body),
            first: Reactive.map(store.select.sections, (all) => all[0]?.id === Number(id)),
            last: Reactive.map(store.select.sections, (all) => all.at(-1)?.id === Number(id)),
          }),
        ),
      ),
      addForm: yield* View.child(AddForm, {}),
    }
  }),
)(DocumentView)
