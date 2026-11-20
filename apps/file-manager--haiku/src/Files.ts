import { Effect, Schema, pipe } from "effect"
import { Dialog } from "@spar/ui"
import { Form, Handle, Props, Reactive, Router, UiState, View } from "spar"
import { FileStore } from "./FileStore.ts"
import {
  ConfirmView,
  FileRowView,
  FilesTableView,
  FilesView,
  FolderActionsView,
  FolderNodeView,
  FolderView,
  MissingView,
  NameFormView,
  NoFilesView,
} from "./FilesView.tsx"
import {
  HOME,
  DialogMode,
  DialogState,
  Folder,
  NameTarget,
  Page,
  Row,
  addressOf,
  childFoldersOf,
  countText,
  currentFor,
  fileNameOf,
  nameOf,
  nameProblem,
  pageOf,
  pathOf,
  pathnameOf,
  targetFor,
} from "./model.ts"

const NameForm = View.taking(
  {
    id: Schema.String,
    submitLabel: Schema.String,
    target: Props.Reactive(NameTarget),
    onCancel: Props.Action,
  },
  Effect.fnUntraced(function* ({ id, submitLabel, target, onCancel }) {
    const store = yield* FileStore
    const router = yield* Router.Router
    const tree = yield* store.select.tree.get
    const start = yield* target.get
    const Draft = Schema.Struct({
      name: Schema.String.check(
        Schema.makeFilter((text: string) => nameProblem(tree, start, text) ?? true),
      ),
    })
    const form = yield* Form.make(Draft, { name: start.initial })
    const commit = (name: string) =>
      Effect.gen(function* () {
        const now = yield* target.get
        if (now.mode === "newFolder") {
          yield* store.commands.folderCreated({ parentId: now.parentId, name })
        }
        if (now.mode === "renameFolder") {
          yield* store.commands.folderRenamed({ id: now.itemId, name })
          yield* router.replace(Router.route(addressOf([...now.parentSegments, name])), {})
        }
        if (now.mode === "renameFile") {
          yield* store.commands.fileRenamed({ id: now.itemId, name })
        }
      })

    return {
      id,
      submitLabel,
      field: form.field("name"),
      busy: form.submitting,
      onSubmit: form.submitThen(({ name }) => commit(name.trim()), onCancel),
      onCancel,
    }
  }),
)(NameFormView)

const FileRow = View.taking(
  {
    entry: Props.Reactive(Row),
    renameFile: Props.Callback(Schema.Int),
    deleteFile: Props.Callback(Schema.Int),
  },
  Effect.fnUntraced(function* ({ entry, renameFile, deleteFile }) {
    const store = yield* FileStore
    const up = yield* Handle.make
    const down = yield* Handle.make
    const id = (yield* entry.get).id

    const moveUp = Effect.gen(function* () {
      const now = yield* entry.get
      yield* store.commands.fileMoved({ id: now.id, direction: "up" })
      yield* Handle.focus(now.position - 1 === 0 ? down : up)
    })

    const moveDown = Effect.gen(function* () {
      const now = yield* entry.get
      yield* store.commands.fileMoved({ id: now.id, direction: "down" })
      yield* Handle.focus(now.position + 1 === now.count - 1 ? up : down)
    })

    return {
      name: Reactive.map(entry, (now) => now.name),
      size: Reactive.map(entry, (now) => now.size),
      upLabel: Reactive.map(entry, (now) => `Move ${now.name} up`),
      downLabel: Reactive.map(entry, (now) => `Move ${now.name} down`),
      renameLabel: Reactive.map(entry, (now) => `Rename ${now.name}`),
      deleteLabel: Reactive.map(entry, (now) => `Delete ${now.name}`),
      first: Reactive.map(entry, (now) => now.position === 0),
      last: Reactive.map(entry, (now) => now.position === now.count - 1),
      up,
      down,
      onUp: moveUp,
      onDown: moveDown,
      onRename: renameFile(id),
      onDelete: deleteFile(id),
    }
  }),
)(FileRowView)

const FilesTable = View.taking(
  {
    files: Props.Reactive(Schema.Array(Row)),
    renameFile: Props.Callback(Schema.Int),
    deleteFile: Props.Callback(Schema.Int),
  },
  Effect.fnUntraced(function* ({ files, renameFile, deleteFile }) {
    const rows = yield* pipe(
      files,
      Reactive.mapBy(
        (row: Row) => String(row.id),
        FileRow,
        (entry) => ({ entry, renameFile, deleteFile }),
      ),
    )

    return { rows }
  }),
)(FilesTableView)

const FolderPanel = View.taking(
  { page: Props.Reactive(Page) },
  Effect.fnUntraced(function* ({ page }) {
    const store = yield* FileStore
    const router = yield* Router.Router
    const newFolder = yield* Handle.make
    const dialog = yield* UiState.make("dialog", DialogState, { mode: "none", fileId: 0 })
    const both = yield* Reactive.zip(dialog, page)
    const target = Reactive.map(both, ([now, shown]) => targetFor(now, shown))

    const isOpen = (mode: DialogMode) => Reactive.map(dialog, (now) => now.mode === mode)
    const closed: DialogState = { mode: "none", fileId: 0 }
    const closeDialog = UiState.set(dialog, closed)
    const openDialog = (mode: DialogMode, fileId: number) => UiState.set(dialog, { mode, fileId })

    const confirmFolderDelete = Effect.gen(function* () {
      const shown = yield* page.get
      yield* closeDialog
      yield* router.go(Router.route(addressOf(shown.segments.slice(0, -1))), {})
      yield* store.commands.folderDeleted({ id: shown.folderId })
    })

    const confirmFileDelete = Effect.gen(function* () {
      const now = yield* dialog.get
      yield* closeDialog
      yield* store.commands.fileDeleted({ id: now.fileId })
      yield* Handle.focus(newFolder)
    })

    const newFolderDialog = yield* pipe(
      isOpen("newFolder"),
      Reactive.when(
        Dialog(
          { id: "new-folder", title: "New folder" },
          View.child(NameForm, {
            id: "new-folder-name",
            submitLabel: "Create",
            target,
            onCancel: closeDialog,
          }),
        ),
        { onClose: closeDialog },
      ),
    )

    const renameFolderDialog = yield* pipe(
      isOpen("renameFolder"),
      Reactive.when(
        Dialog(
          { id: "rename-folder", title: "Rename folder" },
          View.child(NameForm, {
            id: "rename-folder-name",
            submitLabel: "Save",
            target,
            onCancel: closeDialog,
          }),
        ),
        { onClose: closeDialog },
      ),
    )

    const deleteFolderDialog = yield* pipe(
      isOpen("deleteFolder"),
      Reactive.when(
        Dialog(
          { id: "delete-folder", title: "Delete folder" },
          View.child(ConfirmView, {
            text: Reactive.map(page, (now) => `Delete ${now.name} and everything in it?`),
            confirmLabel: "Delete",
            onConfirm: confirmFolderDelete,
            onCancel: closeDialog,
          }),
        ),
        { onClose: closeDialog },
      ),
    )

    const renameFileDialog = yield* pipe(
      isOpen("renameFile"),
      Reactive.when(
        Dialog(
          { id: "rename-file", title: "Rename file" },
          View.child(NameForm, {
            id: "rename-file-name",
            submitLabel: "Save",
            target,
            onCancel: closeDialog,
          }),
        ),
        { onClose: closeDialog },
      ),
    )

    const deleteFileDialog = yield* pipe(
      isOpen("deleteFile"),
      Reactive.when(
        Dialog(
          { id: "delete-file", title: "Delete file" },
          View.child(ConfirmView, {
            text: Reactive.map(both, ([now, shown]) => `Delete ${fileNameOf(shown, now.fileId)}?`),
            confirmLabel: "Delete",
            onConfirm: confirmFileDelete,
            onCancel: closeDialog,
          }),
        ),
        { onClose: closeDialog },
      ),
    )

    const actions = yield* pipe(
      Reactive.map(page, (now) => !now.isHome),
      Reactive.when(FolderActionsView, {
        onRename: openDialog("renameFolder", 0),
        onDelete: openDialog("deleteFolder", 0),
      }),
    )

    const table = yield* pipe(
      Reactive.map(page, (now) => now.files.length > 0),
      Reactive.when(FilesTable, {
        files: Reactive.map(page, (now) => now.files),
        renameFile: (fileId: number) => openDialog("renameFile", fileId),
        deleteFile: (fileId: number) => openDialog("deleteFile", fileId),
      }),
    )

    const empty = yield* pipe(
      Reactive.map(page, (now) => now.files.length === 0),
      Reactive.when(NoFilesView, {}),
    )

    return {
      name: Reactive.map(page, (now) => now.name),
      count: Reactive.map(page, (now) => countText(now.files.length)),
      newFolder,
      onNewFolder: openDialog("newFolder", 0),
      actions,
      table,
      empty,
      newFolderDialog,
      renameFolderDialog,
      deleteFolderDialog,
      renameFileDialog,
      deleteFileDialog,
    }
  }),
)(FolderView)

export const FolderNode = View.taking(
  { id: Schema.Int },
  Effect.fnUntraced(function* ({ id }) {
    const store = yield* FileStore
    const router = yield* Router.Router
    const tree = store.select.tree
    const pathname = Reactive.map(router.location, (now) => pathnameOf(String(now)))
    const both = yield* Reactive.zip(pathname, tree)
    const href = Reactive.map(tree, (now) => addressOf(pathOf(now, id)))
    const name = Reactive.map(tree, (now) => nameOf(now, id))
    const current = Reactive.map(both, ([path, now]) => currentFor(path, now, id))

    const open = Effect.gen(function* () {
      const target = yield* href.get
      yield* router.go(Router.route(target), {})
    })

    const nested: typeof Props.Element.Type = yield* pipe(
      Reactive.map(tree, (now) => childFoldersOf(now, id)),
      Reactive.mapBy(
        (folder: Folder) => String(folder.id),
        FolderNode,
        (_folder, key) => ({ id: Number(key) }),
      ),
    )

    return { name, href, current, onOpen: open, nested }
  }),
)(FolderNodeView)

export const Files = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* FileStore
    const router = yield* Router.Router
    const pathname = Reactive.map(router.location, (now) => pathnameOf(String(now)))
    const both = yield* Reactive.zip(pathname, store.select.tree)
    const page = Reactive.map(both, ([path, now]) => pageOf(path, now))

    const start = yield* pathname.get
    if (start === "/") yield* router.replace(Router.route("/f/"), {})

    const goHome = router.go(Router.route("/f/"), {})

    const folders = yield* pipe(
      Reactive.map(store.select.tree, (now) => childFoldersOf(now, HOME)),
      Reactive.mapBy(
        (folder: Folder) => String(folder.id),
        FolderNode,
        (_folder, key) => ({ id: Number(key) }),
      ),
    )

    const homeCurrent = Reactive.map(
      page,
      (now): "page" | undefined => (now.found && now.isHome ? "page" : undefined),
    )

    const folder = yield* pipe(
      Reactive.map(page, (now) => now.found),
      Reactive.when(FolderPanel, { page }),
    )

    const missing = yield* pipe(
      Reactive.map(page, (now) => !now.found),
      Reactive.when(MissingView, {
        path: Reactive.map(page, (now) => now.path),
        goHome,
      }),
    )

    return { homeCurrent, goHome, folders, folder, missing }
  }),
)(FilesView)
