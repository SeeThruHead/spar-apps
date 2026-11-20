import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { SubmitButton, TextField } from "@spar/ui"

export const FolderNodeView = View.make(
  "FolderNodeView",
  {
    name: Props.Reactive(Schema.String),
    href: Props.Reactive(Schema.String),
    current: Props.Reactive(Schema.UndefinedOr(Schema.Literals(["page"]))),
    onOpen: Props.Action,
    nested: Props.Element,
  },
  (props) => (
    <li>
      <a href={props.href} aria-current={props.current} onClick={Events.prevent(props.onOpen)}>
        {props.name}
      </a>
      <ul>{props.nested}</ul>
    </li>
  ),
)

export const FilesView = View.make(
  "FilesView",
  {
    homeCurrent: Props.Reactive(Schema.UndefinedOr(Schema.Literals(["page"]))),
    goHome: Props.Action,
    folders: Props.Element,
    folder: Props.Element,
    missing: Props.Element,
  },
  (props) => (
    <div class="files">
      <h1>Files</h1>
      <nav aria-label="Folders">
        <a href="/f/" aria-current={props.homeCurrent} onClick={Events.prevent(props.goHome)}>
          Home
        </a>
        <ul>{props.folders}</ul>
      </nav>
      <main>
        {props.folder}
        {props.missing}
      </main>
    </div>
  ),
)

export const MissingView = View.make(
  "MissingView",
  {
    path: Props.Reactive(Schema.String),
    goHome: Props.Action,
  },
  (props) => (
    <div>
      <h2>Folder not found</h2>
      <p>There is no folder at {props.path}.</p>
      <a href="/f/" onClick={Events.prevent(props.goHome)}>
        Go to Home
      </a>
    </div>
  ),
)

export const FolderView = View.make(
  "FolderView",
  {
    name: Props.Reactive(Schema.String),
    count: Props.Reactive(Schema.String),
    newFolder: Props.Handle,
    onNewFolder: Props.Action,
    actions: Props.Element,
    table: Props.Element,
    empty: Props.Element,
    newFolderDialog: Props.Element,
    renameFolderDialog: Props.Element,
    deleteFolderDialog: Props.Element,
    renameFileDialog: Props.Element,
    deleteFileDialog: Props.Element,
  },
  (props) => (
    <section>
      <h2>{props.name}</h2>
      <button type="button" ref={props.newFolder} onClick={props.onNewFolder}>
        New folder
      </button>
      {props.actions}
      <p role="status" aria-label="File count">
        {props.count}
      </p>
      {props.table}
      {props.empty}
      {props.newFolderDialog}
      {props.renameFolderDialog}
      {props.deleteFolderDialog}
      {props.renameFileDialog}
      {props.deleteFileDialog}
    </section>
  ),
)

export const FolderActionsView = View.make(
  "FolderActionsView",
  {
    onRename: Props.Action,
    onDelete: Props.Action,
  },
  (props) => (
    <span>
      <button type="button" onClick={props.onRename}>
        Rename folder
      </button>
      <button type="button" onClick={props.onDelete}>
        Delete folder
      </button>
    </span>
  ),
)

export const NoFilesView = View.make("NoFilesView", {}, () => <p>This folder has no files.</p>)

export const FilesTableView = View.make(
  "FilesTableView",
  {
    rows: Props.Element,
  },
  (props) => (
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
  ),
)

export const FileRowView = View.make(
  "FileRowView",
  {
    name: Props.Reactive(Schema.String),
    size: Props.Reactive(Schema.String),
    upLabel: Props.Reactive(Schema.String),
    downLabel: Props.Reactive(Schema.String),
    renameLabel: Props.Reactive(Schema.String),
    deleteLabel: Props.Reactive(Schema.String),
    first: Props.Reactive(Schema.Boolean),
    last: Props.Reactive(Schema.Boolean),
    up: Props.Handle,
    down: Props.Handle,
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
        <button type="button" aria-label={props.renameLabel} onClick={props.onRename}>
          Rename
        </button>
        <button type="button" aria-label={props.deleteLabel} onClick={props.onDelete}>
          Delete
        </button>
      </td>
    </tr>
  ),
)

export const NameFormView = View.make(
  "NameFormView",
  {
    id: Schema.String,
    submitLabel: Schema.String,
    field: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onSubmit: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <form onSubmit={Events.prevent(props.onSubmit)}>
      <TextField
        id={props.id}
        label="Name"
        hint="Names must be unique in this folder"
        type="text"
        field={props.field}
      />
      <p>
        <button type="button" onClick={props.onCancel}>
          Cancel
        </button>{" "}
        <SubmitButton label={props.submitLabel} busy={props.busy} />
      </p>
    </form>
  ),
)

export const ConfirmView = View.make(
  "ConfirmView",
  {
    text: Props.Reactive(Schema.String),
    confirmLabel: Schema.String,
    onConfirm: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <div>
      <p>{props.text}</p>
      <p>
        <button type="button" onClick={props.onConfirm}>
          {props.confirmLabel}
        </button>{" "}
        <button type="button" onClick={props.onCancel}>
          Cancel
        </button>
      </p>
    </div>
  ),
)
