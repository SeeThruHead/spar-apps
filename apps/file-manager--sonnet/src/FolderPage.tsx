import { Effect, Schema } from "effect"
import {
  For,
  Handle,
  Reactive,
  Show,
  UiState,
  compose,
  withProps,
} from "spar"
import { countText, resolve, rowsOf } from "./domain.ts"
import { ConfirmDialog, NameDialog } from "./Dialogs.tsx"
import { FileRow } from "./FileRow.tsx"
import { FilesStore } from "./FilesStore.ts"
import { FolderTree } from "./FolderTree.tsx"
import { focus } from "./focus.ts"
import { navigation } from "./routes.ts"

const MainDialog = Schema.Literals(["none", "new", "rename", "delete"])

const withMain = Effect.fnUntraced(function* (props: {
  readonly folderId: number
  readonly segments: ReadonlyArray<string>
}) {
  const store = yield* FilesStore
  const nav = yield* navigation()
  const folderId = props.folderId
  const initialFolders = yield* store.select.folders.get
  const fallback = initialFolders.find((folder) => folder.id === folderId)?.name ?? "Home"
  const newBtn = yield* Handle.make
  const renameBtn = yield* Handle.make
  const deleteBtn = yield* Handle.make
  const dialog = yield* UiState.make("dialog", MainDialog, "none")
  const rows = Reactive.map(store.select.files, (files) => rowsOf(files, folderId))
  const title = Reactive.map(
    store.select.folders,
    (folders) => folders.find((folder) => folder.id === folderId)?.name ?? fallback,
  )

  const closeTo = Effect.fnUntraced(function* (handle: Handle.Handle) {
    yield* focus(handle)
    yield* UiState.set(dialog, "none")
  })

  return {
    newBtn,
    renameBtn,
    deleteBtn,
    rows,
    title,
    notHome: Reactive.map(store.select.folders, () => folderId !== 0),
    countText: Reactive.map(rows, (list) => countText(list.length)),
    hasFiles: Reactive.map(rows, (list) => list.length > 0),
    noFiles: Reactive.map(rows, (list) => list.length === 0),
    deleteMessage: Reactive.map(title, (name) => `Delete ${name} and everything in it?`),
    creating: Reactive.map(dialog, (now) => now === "new"),
    renaming: Reactive.map(dialog, (now) => now === "rename"),
    deleting: Reactive.map(dialog, (now) => now === "delete"),
    openNew: UiState.set(dialog, "new"),
    openRename: UiState.set(dialog, "rename"),
    openDelete: UiState.set(dialog, "delete"),
    closeNew: closeTo(newBtn),
    closeRename: closeTo(renameBtn),
    closeDelete: closeTo(deleteBtn),
    confirmDelete: Effect.andThen(
      store.commands.folderDeleted({ id: folderId }),
      nav.go(props.segments.slice(0, -1)),
    ),
  }
})

export const FolderMain = compose(
  withProps({ folderId: Schema.Int, segments: Schema.Array(Schema.String) }),
  withMain,
)((props) => (
  <main>
    <h2>{props.title}</h2>
    <button type="button" ref={props.newBtn} onClick={props.openNew}>
      New folder
    </button>
    <Show when={props.notHome}>
      <button type="button" ref={props.renameBtn} onClick={props.openRename}>
        Rename folder
      </button>
    </Show>
    <Show when={props.notHome}>
      <button type="button" ref={props.deleteBtn} onClick={props.openDelete}>
        Delete folder
      </button>
    </Show>
    <p role="status" aria-label="File count">
      {props.countText}
    </p>
    <Show when={props.hasFiles}>
      <table aria-label="Files">
        <thead>
          <tr>
            <th>Name</th>
            <th>Size</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <For each={props.rows} by={(row) => String(row.id)}>
            {(row) => <FileRow row={row} newFolder={props.newBtn} />}
          </For>
        </tbody>
      </table>
    </Show>
    <Show when={props.noFiles}>
      <p>This folder has no files.</p>
    </Show>
    <Show when={props.creating}>
      <NameDialog kind="newFolder" targetId={props.folderId} onClose={props.closeNew} />
    </Show>
    <Show when={props.renaming}>
      <NameDialog kind="renameFolder" targetId={props.folderId} onClose={props.closeRename} />
    </Show>
    <Show when={props.deleting}>
      <ConfirmDialog
        title="Delete folder"
        message={props.deleteMessage}
        onConfirm={props.confirmDelete}
        onClose={props.closeDelete}
      />
    </Show>
  </main>
))

const withHomeLink = Effect.fnUntraced(function* () {
  const nav = yield* navigation()

  return { homeClick: nav.link([]).onClick }
})

export const NotFoundMain = compose(
  withProps({ message: Schema.String }),
  withHomeLink,
)((props) => (
  <main>
    <h2>Folder not found</h2>
    <p>{props.message}</p>
    <a href="/f/" onClick={props.homeClick}>
      Go to Home
    </a>
  </main>
))

const withLocate = Effect.fnUntraced(function* (props: { readonly segments: ReadonlyArray<string> }) {
  const store = yield* FilesStore
  const folders = yield* store.select.folders.get
  const found = resolve(folders, props.segments)
  const id = found?.id ?? -1

  return {
    currentId: id,
    folderId: id,
    exists: Reactive.map(store.select.folders, () => found !== undefined),
    missing: Reactive.map(store.select.folders, () => found === undefined),
    message: `There is no folder at /f/${props.segments.join("/")}.`,
  }
})

export const FolderPage = compose(
  withProps({ segments: Schema.Array(Schema.String) }),
  withLocate,
)((props) => (
  <div class="page">
    <h1>Files</h1>
    <FolderTree currentId={props.currentId} />
    <Show when={props.exists}>
      <FolderMain folderId={props.folderId} segments={props.segments} />
    </Show>
    <Show when={props.missing}>
      <NotFoundMain message={props.message} />
    </Show>
  </div>
))

const withPathname = () =>
  Effect.sync(() => ({
    message: `There is no folder at ${decodeURIComponent(window.location.pathname)}.`,
  }))

export const OtherPage = compose(withPathname)((props) => (
  <div class="page">
    <h1>Files</h1>
    <FolderTree currentId={-1} />
    <NotFoundMain message={props.message} />
  </div>
))

export const HomePage = compose(withProps({}))(() => <FolderPage segments={[]} />)

export const Depth1 = compose(withProps({ s0: Schema.String }))((props) => (
  <FolderPage segments={[props.s0]} />
))

export const Depth2 = compose(withProps({ s0: Schema.String, s1: Schema.String }))((props) => (
  <FolderPage segments={[props.s0, props.s1]} />
))

export const Depth3 = compose(
  withProps({ s0: Schema.String, s1: Schema.String, s2: Schema.String }),
)((props) => <FolderPage segments={[props.s0, props.s1, props.s2]} />)

export const Depth4 = compose(
  withProps({ s0: Schema.String, s1: Schema.String, s2: Schema.String, s3: Schema.String }),
)((props) => <FolderPage segments={[props.s0, props.s1, props.s2, props.s3]} />)

export const Depth5 = compose(
  withProps({
    s0: Schema.String,
    s1: Schema.String,
    s2: Schema.String,
    s3: Schema.String,
    s4: Schema.String,
  }),
)((props) => <FolderPage segments={[props.s0, props.s1, props.s2, props.s3, props.s4]} />)

export const Depth6 = compose(
  withProps({
    s0: Schema.String,
    s1: Schema.String,
    s2: Schema.String,
    s3: Schema.String,
    s4: Schema.String,
    s5: Schema.String,
  }),
)((props) => (
  <FolderPage segments={[props.s0, props.s1, props.s2, props.s3, props.s4, props.s5]} />
))
