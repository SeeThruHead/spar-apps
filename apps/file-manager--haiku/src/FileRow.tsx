import { Effect, Schema, Stream, pipe } from "effect"
import { Handle, Props, Reactive, UiState, compose, withEffect, withProps } from "spar"
import { ConfirmDialog, nameDialog } from "./Dialogs.tsx"
import { FilesStore } from "./FilesStore.ts"
import { Item, LastMoved, RowModel } from "./files.ts"

export const FileRow = compose(
  withProps({
    file: Props.Reactive(RowModel),
    id: Schema.String,
    moved: Props.Reactive(Schema.NullOr(LastMoved)),
    items: Props.Reactive(Schema.Array(Item)),
    moveUp: Props.Action,
    moveDown: Props.Action,
    remove: Props.Action,
    returnFocus: Props.Handle,
  }),
  () =>
    Effect.gen(function* () {
      const upButton = yield* Handle.make
      const downButton = yield* Handle.make
      const renameButton = yield* Handle.make
      return { upButton, downButton, renameButton }
    }),
  (props) =>
    Effect.gen(function* () {
      const store = yield* FilesStore
      const dialog = yield* UiState.make(
        "dialog",
        Schema.Literals(["none", "rename", "delete"]),
        "none",
      )
      const close = UiState.set(dialog, "none")
      const renameDialog = yield* pipe(
        Reactive.map(dialog, (now) => now === "rename"),
        Reactive.when(
          nameDialog((name: string) => store.commands.fileRenamed({ id: props.id, name })),
          {
            title: "Rename file",
            submitLabel: "Save",
            initial: Reactive.map(props.file, (now) => now.name),
            taken: Reactive.map(props.items, (items) =>
              items.filter((item) => item.key !== props.id).map((item) => item.name),
            ),
            onClose: close,
            returnTo: props.renameButton,
          },
        ),
      )
      const deleteDialog = yield* pipe(
        Reactive.map(dialog, (now) => now === "delete"),
        Reactive.when(ConfirmDialog, {
          title: "Delete file",
          text: Reactive.map(props.file, (now) => `Delete ${now.name}?`),
          confirmLabel: "Delete",
          onConfirm: props.remove,
          onClose: close,
          returnTo: props.returnFocus,
        }),
      )
      return {
        renameDialog,
        deleteDialog,
        openRename: UiState.set(dialog, "rename"),
        openDelete: UiState.set(dialog, "delete"),
      }
    }),
  withEffect(
    (props: {
      readonly id: string
      readonly moved: Reactive.Reactive<LastMoved | null>
      readonly file: Reactive.Reactive<RowModel>
      readonly upButton: Handle.Handle
      readonly downButton: Handle.Handle
    }) =>
    Stream.runForEach(Stream.drop(props.moved.changes, 1), (moved) =>
      moved === null || moved.id !== props.id
        ? Effect.void
        : Effect.flatMap(props.file.get, (now) =>
            Handle.focus(
              moved.by === "up"
                ? now.first
                  ? props.downButton
                  : props.upButton
                : now.last
                  ? props.upButton
                  : props.downButton,
            ),
          ),
    ),
  ),
)((props) => (
  <tr>
    <td>{Reactive.map(props.file, (now) => now.name)}</td>
    <td>{Reactive.map(props.file, (now) => now.size)}</td>
    <td>
      <button
        type="button"
        class="spar-button spar-quiet"
        ref={props.upButton}
        aria-label={Reactive.map(props.file, (now) => `Move ${now.name} up`)}
        disabled={Reactive.map(props.file, (now) => now.first)}
        onClick={props.moveUp}
      >
        Up
      </button>{" "}
      <button
        type="button"
        class="spar-button spar-quiet"
        ref={props.downButton}
        aria-label={Reactive.map(props.file, (now) => `Move ${now.name} down`)}
        disabled={Reactive.map(props.file, (now) => now.last)}
        onClick={props.moveDown}
      >
        Down
      </button>{" "}
      <button
        type="button"
        class="spar-button spar-quiet"
        ref={props.renameButton}
        aria-label={Reactive.map(props.file, (now) => `Rename ${now.name}`)}
        onClick={props.openRename}
      >
        Rename
      </button>{" "}
      <button
        type="button"
        class="spar-button spar-quiet"
        aria-label={Reactive.map(props.file, (now) => `Delete ${now.name}`)}
        onClick={props.openDelete}
      >
        Delete
      </button>
      {props.renameDialog}
      {props.deleteDialog}
    </td>
  </tr>
))
