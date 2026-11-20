import { Schema } from "effect"
import { Events, Props, View } from "spar"

export const FileRowView = View.make(
  "FileRowView",
  {
    name: Props.Reactive(Schema.String),
    size: Props.Reactive(Schema.String),
    upLabel: Props.Reactive(Schema.String),
    downLabel: Props.Reactive(Schema.String),
    renameLabel: Props.Reactive(Schema.String),
    deleteLabel: Props.Reactive(Schema.String),
    upDisabled: Props.Reactive(Schema.Boolean),
    downDisabled: Props.Reactive(Schema.Boolean),
    upRef: Props.Handle,
    downRef: Props.Handle,
    onUp: Props.Action,
    onDown: Props.Action,
    onRename: Props.Action,
    onDelete: Props.Action,
  },
  (props) => (
    <tr>
      <td>{props.name}</td>
      <td>{props.size}</td>
      <td>
        <button
          type="button"
          class="spar-button spar-quiet"
          aria-label={props.upLabel}
          disabled={props.upDisabled}
          ref={props.upRef}
          onClick={props.onUp}
        >
          Up
        </button>
        <button
          type="button"
          class="spar-button spar-quiet"
          aria-label={props.downLabel}
          disabled={props.downDisabled}
          ref={props.downRef}
          onClick={props.onDown}
        >
          Down
        </button>
        <button
          type="button"
          class="spar-button spar-quiet"
          aria-label={props.renameLabel}
          onClick={props.onRename}
        >
          Rename
        </button>
        <button
          type="button"
          class="spar-button spar-quiet"
          aria-label={props.deleteLabel}
          onClick={props.onDelete}
        >
          Delete
        </button>
      </td>
    </tr>
  ),
)

export const FileTableView = View.make("FileTableView", { rows: Props.Element }, (props) => (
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
))

export const NoFilesView = View.make("NoFilesView", {}, () => <p>This folder has no files.</p>)

export const FolderButtonsView = View.make(
  "FolderButtonsView",
  { onRename: Props.Action, onDelete: Props.Action },
  (props) => (
    <span class="folder-buttons">
      <button type="button" class="spar-button" onClick={props.onRename}>
        Rename folder
      </button>
      <button type="button" class="spar-button" onClick={props.onDelete}>
        Delete folder
      </button>
    </span>
  ),
)

export const FolderMainView = View.make(
  "FolderMainView",
  {
    heading: Props.Reactive(Schema.String),
    count: Props.Reactive(Schema.String),
    newFolderRef: Props.Handle,
    onNewFolder: Props.Action,
    extra: Props.Element,
    table: Props.Element,
    empty: Props.Element,
    newDialog: Props.Element,
    renameFolderDialog: Props.Element,
    deleteFolderDialog: Props.Element,
    renameFileDialog: Props.Element,
    deleteFileDialog: Props.Element,
  },
  (props) => (
    <div class="folder">
      <h2>{props.heading}</h2>
      <div class="toolbar">
        <button
          type="button"
          class="spar-button"
          ref={props.newFolderRef}
          onClick={props.onNewFolder}
        >
          New folder
        </button>
        {props.extra}
      </div>
      <p role="status" aria-label="File count">
        {props.count}
      </p>
      {props.table}
      {props.empty}
      {props.newDialog}
      {props.renameFolderDialog}
      {props.deleteFolderDialog}
      {props.renameFileDialog}
      {props.deleteFileDialog}
    </div>
  ),
)

export const NotFoundMainView = View.make(
  "NotFoundMainView",
  { text: Schema.String, onHome: Props.Action },
  (props) => (
    <div class="folder">
      <h2>Folder not found</h2>
      <p>{props.text}</p>
      <a href="/f/" onClick={Events.prevent(props.onHome)}>
        Go to Home
      </a>
    </div>
  ),
)
