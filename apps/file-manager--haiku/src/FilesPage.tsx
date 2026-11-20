import { Effect, Schema, Stream, pipe } from "effect"
import { For, Handle, Reactive, Router, Show, UiState, compose, withEffect } from "spar"
import { ConfirmDialog, nameDialog } from "./Dialogs.tsx"
import { FileRow } from "./FileRow.tsx"
import { FilesStore } from "./FilesStore.ts"
import { addressOf, segmentsOf } from "./files.ts"
import type { RowModel } from "./files.ts"
import { TreeItem } from "./TreeItem.tsx"

const withFiles = () =>
  Effect.gen(function* () {
    const store = yield* FilesStore
    const router = yield* Router.Router
    const pathname = yield* Effect.sync(() => window.location.pathname)
    yield* store.commands.navigated({ path: segmentsOf(pathname) })
    const page = store.select.page
    const home = store.select.home
    const opened = store.select.opened
    const lastMoved = store.select.lastMoved
    const newButton = yield* Handle.make
    const renameButton = yield* Handle.make
    const deleteButton = yield* Handle.make
    const dialog = yield* UiState.make(
      "dialog",
      Schema.Literals(["none", "newFolder", "renameFolder", "deleteFolder"]),
      "none",
    )
    const close = UiState.set(dialog, "none")
    const rows = yield* pipe(
      Reactive.map(page, (now) => now.rows),
      Reactive.mapBy((row: RowModel) => row.id, FileRow, (file, id) => ({
        file,
        id,
        moved: lastMoved,
        items: Reactive.map(page, (now) => now.items),
        moveUp: store.commands.fileMoved({ id, by: "up" }),
        moveDown: store.commands.fileMoved({ id, by: "down" }),
        remove: store.commands.fileDeleted({ id }),
        returnFocus: newButton,
      })),
    )
    const newDialog = yield* pipe(
      Reactive.map(dialog, (now) => now === "newFolder"),
      Reactive.when(nameDialog((name: string) => store.commands.folderCreated({ name })), {
        title: "New folder",
        submitLabel: "Create",
        initial: Reactive.succeed(""),
        taken: Reactive.map(page, (now) => now.items.map((item) => item.name)),
        onClose: close,
        returnTo: newButton,
      }),
    )
    const renameDialog = yield* pipe(
      Reactive.map(dialog, (now) => now === "renameFolder"),
      Reactive.when(nameDialog((name: string) => store.commands.folderRenamed({ name })), {
        title: "Rename folder",
        submitLabel: "Save",
        initial: Reactive.map(page, (now) => now.title),
        taken: Reactive.map(page, (now) => now.parentItems.map((item) => item.name)),
        onClose: close,
        returnTo: renameButton,
      }),
    )
    const deleteDialog = yield* pipe(
      Reactive.map(dialog, (now) => now === "deleteFolder"),
      Reactive.when(ConfirmDialog, {
        title: "Delete folder",
        text: Reactive.map(page, (now) => `Delete ${now.title} and everything in it?`),
        confirmLabel: "Delete",
        onConfirm: store.commands.folderDeleted(),
        onClose: close,
        returnTo: deleteButton,
      }),
    )
    return {
      followLinks: router.followLinks,
      opened,
      roots: Reactive.map(home, (now) => now.folders),
      open: Reactive.map(page, (now) => now.open),
      homeCurrent: Reactive.map(page, (now) => (now.open === "/f/" ? "page" : undefined)),
      missing: Reactive.map(page, (now) => !now.found),
      found: Reactive.map(page, (now) => now.found),
      shown: Reactive.map(page, (now) => now.shown),
      title: Reactive.map(page, (now) => now.title),
      notHome: Reactive.map(page, (now) => now.notHome),
      count: Reactive.map(page, (now) => now.count),
      hasFiles: Reactive.map(page, (now) => now.hasFiles),
      noFiles: Reactive.map(page, (now) => now.noFiles),
      rows,
      newButton,
      renameButton,
      deleteButton,
      openNew: UiState.set(dialog, "newFolder"),
      openRename: UiState.set(dialog, "renameFolder"),
      openDelete: UiState.set(dialog, "deleteFolder"),
      newDialog,
      renameDialog,
      deleteDialog,
    }
  })

export const FilesPage = compose(
  withFiles,
  withEffect((props: { readonly opened: Reactive.Reactive<ReadonlyArray<string>> }) =>
    Stream.runForEach(props.opened.changes, (path) =>
      Effect.sync(() => history.replaceState(history.state, "", addressOf(path))),
    ),
  ),
)((props) => (
  <div class="files" onClick={props.followLinks}>
    <h1>Files</h1>
    <nav aria-label="Folders">
      <a href="/f/" aria-current={props.homeCurrent}>
        Home
      </a>
      <ul>
        <For each={props.roots} by={(folder) => folder.name}>
          {(folder, key) => <TreeItem name={key} parent={[]} folder={folder} open={props.open} />}
        </For>
      </ul>
    </nav>
    <main>
      <Show when={props.missing}>
        <div>
          <h2>Folder not found</h2>
          <p>There is no folder at {props.shown}.</p>
          <a href="/f/">Go to Home</a>
        </div>
      </Show>
      <Show when={props.found}>
        <div>
          <h2>{props.title}</h2>
          <p>
            <button type="button" class="spar-button" ref={props.newButton} onClick={props.openNew}>
              New folder
            </button>{" "}
            <Show when={props.notHome}>
              <span>
                <button
                  type="button"
                  class="spar-button"
                  ref={props.renameButton}
                  onClick={props.openRename}
                >
                  Rename folder
                </button>{" "}
                <button
                  type="button"
                  class="spar-button"
                  ref={props.deleteButton}
                  onClick={props.openDelete}
                >
                  Delete folder
                </button>
              </span>
            </Show>
          </p>
          <p role="status" aria-label="File count">
            {props.count}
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
              <tbody>{props.rows}</tbody>
            </table>
          </Show>
          <Show when={props.noFiles}>
            <p>This folder has no files.</p>
          </Show>
        </div>
      </Show>
    </main>
    {props.newDialog}
    {props.renameDialog}
    {props.deleteDialog}
  </div>
))
