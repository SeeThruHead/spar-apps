import { Effect, Schema, pipe } from "effect"
import { Form, Props, Reactive, UiState, View } from "spar"
import { DocumentStore, Section } from "./DocumentStore.ts"
import { DUPLICATE, HeadingField, taken } from "./headings.ts"
import { focusById } from "./focus.ts"
import {
  AddSectionView,
  DocumentView,
  OutlineItemView,
  SectionDisplayView,
  SectionEditView,
  SectionView,
} from "./DocumentView.tsx"

const Draft = Schema.Struct({ heading: HeadingField, body: Schema.String })

const refuseTaken = (sections: ReadonlyArray<Section>, heading: string, except: number | null) =>
  taken(sections, heading, except)
    ? Effect.fail(new Form.Rejected({ message: DUPLICATE, fields: { heading: DUPLICATE } }))
    : Effect.void

const sectionKey = (section: Section): string => String(section.id)

const SectionEditor = View.taking(
  {
    id: Schema.Int,
    section: Props.Reactive(Section),
    editing: Props.State(Schema.NullOr(Schema.Int)),
    editId: Schema.String,
  },
  Effect.fnUntraced(function* ({ id, section, editing, editId }) {
    const store = yield* DocumentStore
    const current = yield* section.get
    const form = yield* Form.make(Draft, { heading: current.heading, body: current.body })
    const close = [UiState.set(editing, null), focusById(editId)]

    return {
      headingId: `edit-heading-${id}`,
      heading: form.field("heading"),
      body: form.field("body"),
      busy: form.submitting,
      onSave: form.submitThen((draft) => {
        const heading = draft.heading.trim()
        return Effect.gen(function* () {
          yield* refuseTaken(yield* store.select.sections.get, heading, id)
          yield* store.commands.edited({ id, heading, body: draft.body })
        })
      }, close),
      onCancel: close,
    }
  }),
)(SectionEditView)

const SectionRow = View.taking(
  {
    section: Props.Reactive(Section),
    editing: Props.State(Schema.NullOr(Schema.Int)),
  },
  Effect.fnUntraced(function* ({ section, editing }) {
    const store = yield* DocumentStore
    const { id } = yield* section.get
    const heading = Reactive.map(section, (now) => now.heading)
    const isEditing = Reactive.map(editing, (now) => now === id)
    const editId = `edit-button-${id}`
    const first = Reactive.map(store.select.sections, (all) => all[0]?.id === id)
    const last = Reactive.map(store.select.sections, (all) => all[all.length - 1]?.id === id)

    const display = yield* pipe(
      Reactive.map(isEditing, (now) => !now),
      Reactive.when(SectionDisplayView, {
        heading,
        body: Reactive.map(section, (now) => now.body),
        editLabel: Reactive.map(heading, (text) => `Edit ${text}`),
        upLabel: Reactive.map(heading, (text) => `Move ${text} up`),
        downLabel: Reactive.map(heading, (text) => `Move ${text} down`),
        deleteLabel: Reactive.map(heading, (text) => `Delete ${text}`),
        editId,
        first,
        last,
        onEdit: [UiState.set(editing, id), focusById(`edit-heading-${id}`)],
        onUp: store.commands.moved({ id, by: -1 }),
        onDown: store.commands.moved({ id, by: 1 }),
        onDelete: store.commands.deleted({ id }),
      }),
    )

    const editor = yield* pipe(
      isEditing,
      Reactive.when(SectionEditor, { id, section, editing, editId }),
    )

    return {
      id: `section-${id}`,
      heading,
      display,
      editor,
    }
  }),
)(SectionView)

const AddSection = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* DocumentStore
    const form = yield* Form.make(Draft, { heading: "", body: "" })

    return {
      heading: form.field("heading"),
      body: form.field("body"),
      busy: form.submitting,
      onSubmit: form.submitThen((draft) => {
        const heading = draft.heading.trim()
        return Effect.gen(function* () {
          yield* refuseTaken(yield* store.select.sections.get, heading, null)
          yield* store.commands.added({ heading, body: draft.body })
        })
      }, form.reset),
    }
  }),
)(AddSectionView)

export const DocumentPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* DocumentStore
    const editing = yield* UiState.make("editing", Schema.NullOr(Schema.Int), null)

    yield* store.commands.historyStarted()

    return {
      undoDisabled: Reactive.map(store.select.canUndo, (can) => !can),
      redoDisabled: Reactive.map(store.select.canRedo, (can) => !can),
      count: store.select.count,
      onUndo: [UiState.set(editing, null), store.commands.undone()],
      onRedo: [UiState.set(editing, null), store.commands.redone()],
      outline: yield* pipe(
        store.select.sections,
        Reactive.mapBy(sectionKey, OutlineItemView, (item, key) => ({
          heading: Reactive.map(item, (now) => now.heading),
          onChoose: focusById(`section-${key}`),
        })),
      ),
      sections: yield* pipe(
        store.select.sections,
        Reactive.mapBy(sectionKey, SectionRow, (item) => ({ section: item, editing })),
      ),
      addForm: yield* View.child(AddSection, {}),
    }
  }),
)(DocumentView)
