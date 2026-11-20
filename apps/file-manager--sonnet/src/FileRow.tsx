import { Effect, Schema } from "effect"
import { Handle, Props, Reactive, Show, UiState, compose, withProps } from "spar"
import { Row, positionOf } from "./domain.ts"
import { ConfirmDialog, NameDialog } from "./Dialogs.tsx"
import { FilesStore } from "./FilesStore.ts"
import { focus } from "./focus.ts"

const RowDialog = Schema.Literals(["none", "rename", "delete"])

const withRow = Effect.fnUntraced(function* (props: {
  readonly row: Reactive.Reactive<Row>
  readonly newFolder: Handle.Handle
}) {
  const store = yield* FilesStore
  const initial = yield* props.row.get
  const id = initial.id
  const up = yield* Handle.make
  const down = yield* Handle.make
  const rename = yield* Handle.make
  const remove = yield* Handle.make
  const dialog = yield* UiState.make("dialog", RowDialog, "none")

  const move = Effect.fnUntraced(function* (
    by: number,
    pressed: Handle.Handle,
    other: Handle.Handle,
  ) {
    yield* store.commands.fileMoved({ id, by })
    const files = yield* store.select.files.get
    const position = positionOf(files, id)
    const edge = by < 0 ? 0 : position.count - 1
    yield* focus(position.index === edge ? other : pressed)
  })

  const closeTo = Effect.fnUntraced(function* (handle: Handle.Handle) {
    yield* focus(handle)
    yield* UiState.set(dialog, "none")
  })

  return {
    fileId: id,
    up,
    down,
    rename,
    remove,
    name: Reactive.map(props.row, (now) => now.name),
    size: Reactive.map(props.row, (now) => now.size),
    first: Reactive.map(props.row, (now) => now.first),
    last: Reactive.map(props.row, (now) => now.last),
    upLabel: Reactive.map(props.row, (now) => `Move ${now.name} up`),
    downLabel: Reactive.map(props.row, (now) => `Move ${now.name} down`),
    renameLabel: Reactive.map(props.row, (now) => `Rename ${now.name}`),
    deleteLabel: Reactive.map(props.row, (now) => `Delete ${now.name}`),
    deleteMessage: Reactive.map(props.row, (now) => `Delete ${now.name}?`),
    renaming: Reactive.map(dialog, (now) => now === "rename"),
    deleting: Reactive.map(dialog, (now) => now === "delete"),
    onUp: move(-1, up, down),
    onDown: move(1, down, up),
    openRename: UiState.set(dialog, "rename"),
    openDelete: UiState.set(dialog, "delete"),
    closeRename: closeTo(rename),
    closeDelete: closeTo(remove),
    confirmDelete: Effect.andThen(focus(props.newFolder), store.commands.fileDeleted({ id })),
  }
})

export const FileRow = compose(
  withProps({ row: Props.Reactive(Row), newFolder: Props.Handle }),
  withRow,
)((props) => (
  <tr>
    <td>{props.name}</td>
    <td>{props.size}</td>
    <td>
      <button
        type="button"
        ref={props.up}
        aria-label={props.upLabel}
        disabled={props.first}
        onClick={props.onUp}
      >
        Up
      </button>
      <button
        type="button"
        ref={props.down}
        aria-label={props.downLabel}
        disabled={props.last}
        onClick={props.onDown}
      >
        Down
      </button>
      <button type="button" ref={props.rename} aria-label={props.renameLabel} onClick={props.openRename}>
        Rename
      </button>
      <button type="button" ref={props.remove} aria-label={props.deleteLabel} onClick={props.openDelete}>
        Delete
      </button>
      <Show when={props.renaming}>
        <NameDialog kind="renameFile" targetId={props.fileId} onClose={props.closeRename} />
      </Show>
      <Show when={props.deleting}>
        <ConfirmDialog
          title="Delete file"
          message={props.deleteMessage}
          onConfirm={props.confirmDelete}
          onClose={props.closeDelete}
        />
      </Show>
    </td>
  </tr>
))
