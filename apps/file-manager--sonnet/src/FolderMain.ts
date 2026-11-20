import { Effect, Schema, pipe } from "effect"
import { Handle, Props, Reactive, UiState, View } from "spar"
import { Dialog } from "@spar/ui"
import { FileItem, FsStore } from "./FsStore.ts"
import { Confirm, NewFolderForm, RenameFileForm, RenameFolderForm } from "./Forms.ts"
import { navigation } from "./nav.ts"
import {
  FileRowView,
  FileTableView,
  FolderButtonsView,
  FolderMainView,
  NoFilesView,
  NotFoundMainView,
} from "./FolderMainView.tsx"

const Modal = Schema.Struct({
  kind: Schema.Literals(["none", "new", "renameFolder", "deleteFolder", "renameFile", "deleteFile"]),
  fileId: Schema.Int,
})

const closed: typeof Modal.Type = { kind: "none", fileId: 0 }

const FileRow = View.taking(
  {
    file: Props.Reactive(FileItem),
    files: Props.Reactive(Schema.Array(FileItem)),
    onRename: Props.Action,
    onDelete: Props.Action,
  },
  Effect.fnUntraced(function* (props) {
    const store = yield* FsStore
    const up = yield* Handle.make
    const down = yield* Handle.make
    const first = yield* props.file.get
    const id = first.id

    const position = Effect.gen(function* () {
      const all = yield* props.files.get

      return { at: all.findIndex((file) => file.id === id), last: all.length - 1 }
    })

    return {
      name: Reactive.map(props.file, (now) => now.name),
      size: Reactive.map(props.file, (now) => now.size),
      upLabel: Reactive.map(props.file, (now) => `Move ${now.name} up`),
      downLabel: Reactive.map(props.file, (now) => `Move ${now.name} down`),
      renameLabel: Reactive.map(props.file, (now) => `Rename ${now.name}`),
      deleteLabel: Reactive.map(props.file, (now) => `Delete ${now.name}`),
      upDisabled: Reactive.map(props.files, (all) => all[0]?.id === id),
      downDisabled: Reactive.map(props.files, (all) => all[all.length - 1]?.id === id),
      upRef: up,
      downRef: down,
      onUp: Effect.gen(function* () {
        yield* store.commands.fileMoved({ id, by: -1 })

        const now = yield* position

        yield* Handle.focus(now.at === 0 ? down : up)
      }),
      onDown: Effect.gen(function* () {
        yield* store.commands.fileMoved({ id, by: 1 })

        const now = yield* position

        yield* Handle.focus(now.at === now.last ? up : down)
      }),
      onRename: props.onRename,
      onDelete: props.onDelete,
    }
  }),
)(FileRowView)

const FileTable = View.taking(
  {
    files: Props.Reactive(Schema.Array(FileItem)),
    onRename: Props.Callback(Schema.Int),
    onDelete: Props.Callback(Schema.Int),
  },
  Effect.fnUntraced(function* (props) {
    return {
      rows: yield* pipe(
        props.files,
        Reactive.mapBy(
          (file: FileItem) => String(file.id),
          FileRow,
          (file, key) => ({
            file,
            files: props.files,
            onRename: props.onRename(Number(key)),
            onDelete: props.onDelete(Number(key)),
          }),
        ),
      ),
    }
  }),
)(FileTableView)

const NoFiles = View.connect(() => Effect.succeed({}))(NoFilesView)

const FolderButtons = View.taking(
  { onRename: Props.Action, onDelete: Props.Action },
  (props) => Effect.succeed({ onRename: props.onRename, onDelete: props.onDelete }),
)(FolderButtonsView)

export const FolderMain = View.taking(
  { folderId: Schema.Int, path: Schema.Array(Schema.String) },
  Effect.fnUntraced(function* (props) {
    const store = yield* FsStore
    const nav = yield* navigation
    const modal = yield* UiState.make("dialog", Modal, closed)
    const newFolder = yield* Handle.make
    const state = yield* store.select.fs.get
    const folderName = state.folders.find((folder) => folder.id === props.folderId)?.name ?? ""
    const parentPath = props.path.slice(0, -1)
    const close = UiState.set(modal, closed)
    const modalOf = (kind: (typeof Modal.Type)["kind"], fileId: number): typeof Modal.Type => ({
      kind,
      fileId,
    })
    const files = Reactive.map(store.select.files, (all) =>
      all.filter((file) => file.folder === props.folderId),
    )
    const opens = (kind: (typeof Modal.Type)["kind"]) =>
      Reactive.map(modal, (now) => now.kind === kind)
    const picked = yield* Reactive.zip(modal, store.select.files)

    return {
      heading: Reactive.map(
        store.select.folders,
        (all) => all.find((folder) => folder.id === props.folderId)?.name ?? "",
      ),
      count: Reactive.map(files, (all) => (all.length === 1 ? "1 file" : `${all.length} files`)),
      newFolderRef: newFolder,
      onNewFolder: UiState.set(modal, modalOf("new", 0)),
      extra: yield* pipe(
        Reactive.succeed(props.folderId !== 0),
        Reactive.when(FolderButtons, {
          onRename: UiState.set(modal, modalOf("renameFolder", 0)),
          onDelete: UiState.set(modal, modalOf("deleteFolder", 0)),
        }),
      ),
      table: yield* pipe(
        Reactive.map(files, (all) => all.length > 0),
        Reactive.when(FileTable, {
          files,
          onRename: (id: number) => UiState.set(modal, modalOf("renameFile", id)),
          onDelete: (id: number) => UiState.set(modal, modalOf("deleteFile", id)),
        }),
      ),
      empty: yield* pipe(
        Reactive.map(files, (all) => all.length === 0),
        Reactive.when(NoFiles, {}),
      ),
      newDialog: yield* pipe(
        opens("new"),
        Reactive.when(
          Dialog(
            { id: "new-folder", title: "New folder" },
            View.child(NewFolderForm, { parent: props.folderId, onDone: close, onCancel: close }),
          ),
          { onClose: close },
        ),
      ),
      renameFolderDialog: yield* pipe(
        opens("renameFolder"),
        Reactive.when(
          Dialog(
            { id: "rename-folder", title: "Rename folder" },
            View.child(RenameFolderForm, {
              id: props.folderId,
              parentPath,
              onDone: close,
              onCancel: close,
            }),
          ),
          { onClose: close },
        ),
      ),
      deleteFolderDialog: yield* pipe(
        opens("deleteFolder"),
        Reactive.when(
          Dialog(
            { id: "delete-folder", title: "Delete folder" },
            View.child(Confirm, {
              text: Reactive.succeed(`Delete ${folderName} and everything in it?`),
              onConfirm: Effect.gen(function* () {
                yield* store.commands.folderDeleted({ id: props.folderId })
                yield* nav.go(parentPath)
              }),
              onCancel: close,
            }),
          ),
          { onClose: close },
        ),
      ),
      renameFileDialog: yield* pipe(
        opens("renameFile"),
        Reactive.when(
          Dialog(
            { id: "rename-file", title: "Rename file" },
            View.child(RenameFileForm, {
              fileId: Reactive.map(modal, (now) => now.fileId),
              onDone: close,
              onCancel: close,
            }),
          ),
          { onClose: close },
        ),
      ),
      deleteFileDialog: yield* pipe(
        opens("deleteFile"),
        Reactive.when(
          Dialog(
            { id: "delete-file", title: "Delete file" },
            View.child(Confirm, {
              text: Reactive.map(
                picked,
                ([now, all]) => `Delete ${all.find((file) => file.id === now.fileId)?.name ?? ""}?`,
              ),
              onConfirm: Effect.gen(function* () {
                const now = yield* modal.get

                yield* store.commands.fileDeleted({ id: now.fileId })
                yield* UiState.set(modal, closed)
                yield* Handle.focus(newFolder)
              }),
              onCancel: close,
            }),
          ),
          { onClose: close },
        ),
      ),
    }
  }),
)(FolderMainView)

export const NotFoundMain = View.taking(
  { text: Schema.String },
  Effect.fnUntraced(function* (props) {
    const nav = yield* navigation

    return { text: props.text, onHome: nav.go([]) }
  }),
)(NotFoundMainView)
