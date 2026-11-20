import { Effect, Schema } from "effect"
import { Form, Props, View } from "spar"
import { FsStore, takenIn } from "./FsStore.ts"
import { navigation } from "./nav.ts"
import { ConfirmView, NameFormView } from "./FormsView.tsx"

const problem =
  (taken: ReadonlyArray<string>) =>
  (text: string): true | string => {
    const name = text.trim()

    if (name === "") return "Name is required"
    if (name.includes("/")) return "Name cannot contain /"
    if (taken.includes(name)) return "That name is already taken"

    return true
  }

const draftOf = (taken: ReadonlyArray<string>) =>
  Schema.Struct({
    name: Schema.String.check(Schema.makeFilter(problem(taken))),
  })

export const NewFolderForm = View.taking(
  { parent: Schema.Int, onDone: Props.Action, onCancel: Props.Action },
  Effect.fnUntraced(function* (props) {
    const store = yield* FsStore
    const state = yield* store.select.fs.get
    const form = yield* Form.make(draftOf(takenIn(state, props.parent, "")), { name: "" })

    return {
      id: "new-folder-name",
      submitLabel: "Create",
      field: form.field("name"),
      busy: form.submitting,
      onSubmit: form.submitThen(
        ({ name }) => store.commands.folderCreated({ parent: props.parent, name: name.trim() }),
        props.onDone,
      ),
      onCancel: props.onCancel,
    }
  }),
)(NameFormView)

export const RenameFolderForm = View.taking(
  {
    id: Schema.Int,
    parentPath: Schema.Array(Schema.String),
    onDone: Props.Action,
    onCancel: Props.Action,
  },
  Effect.fnUntraced(function* (props) {
    const store = yield* FsStore
    const nav = yield* navigation
    const state = yield* store.select.fs.get
    const found = state.folders.find((folder) => folder.id === props.id)
    const own = found?.name ?? ""
    const form = yield* Form.make(draftOf(takenIn(state, found?.parent ?? 0, own)), { name: own })

    return {
      id: "rename-folder-name",
      submitLabel: "Save",
      field: form.field("name"),
      busy: form.submitting,
      onSubmit: form.submitThen(
        ({ name }) =>
          Effect.gen(function* () {
            const next = name.trim()

            yield* store.commands.folderRenamed({ id: props.id, name: next })
            yield* nav.replace([...props.parentPath, next])
          }),
        props.onDone,
      ),
      onCancel: props.onCancel,
    }
  }),
)(NameFormView)

export const RenameFileForm = View.taking(
  { fileId: Props.Reactive(Schema.Int), onDone: Props.Action, onCancel: Props.Action },
  Effect.fnUntraced(function* (props) {
    const store = yield* FsStore
    const id = yield* props.fileId.get
    const state = yield* store.select.fs.get
    const found = state.files.find((file) => file.id === id)
    const own = found?.name ?? ""
    const form = yield* Form.make(draftOf(takenIn(state, found?.folder ?? 0, own)), { name: own })

    return {
      id: "rename-file-name",
      submitLabel: "Save",
      field: form.field("name"),
      busy: form.submitting,
      onSubmit: form.submitThen(
        ({ name }) => store.commands.fileRenamed({ id, name: name.trim() }),
        props.onDone,
      ),
      onCancel: props.onCancel,
    }
  }),
)(NameFormView)

export const Confirm = View.taking(
  {
    text: Props.Reactive(Schema.String),
    onConfirm: Props.Action,
    onCancel: Props.Action,
  },
  (props) =>
    Effect.succeed({ text: props.text, onConfirm: props.onConfirm, onCancel: props.onCancel }),
)(ConfirmView)
