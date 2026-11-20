import { Schema } from "effect"
import { Events, Props, View } from "spar"

const Nullable = Props.Reactive(Schema.NullOr(Schema.String))

export const ItemView = View.make(
  "MenuItemView",
  {
    label: Schema.String,
    handle: Props.Handle,
    onActivate: Props.Action,
    onHover: Props.Action,
  },
  (props) => (
    <div
      role="menuitem"
      tabIndex={-1}
      ref={props.handle}
      onClick={props.onActivate}
      onPointerenter={props.onHover}
    >
      {props.label}
    </div>
  ),
)

export const GuardedItemView = View.make(
  "GuardedMenuItemView",
  {
    label: Schema.String,
    handle: Props.Handle,
    disabled: Nullable,
    onActivate: Props.Action,
    onHover: Props.Action,
  },
  (props) => (
    <div
      role="menuitem"
      tabIndex={-1}
      ref={props.handle}
      aria-disabled={props.disabled}
      onClick={props.onActivate}
      onPointerenter={props.onHover}
    >
      {props.label}
    </div>
  ),
)

export const CheckItemView = View.make(
  "CheckMenuItemView",
  {
    label: Schema.String,
    handle: Props.Handle,
    checked: Props.Reactive(Schema.String),
    onActivate: Props.Action,
    onHover: Props.Action,
  },
  (props) => (
    <div
      role="menuitemcheckbox"
      tabIndex={-1}
      ref={props.handle}
      aria-checked={props.checked}
      onClick={props.onActivate}
      onPointerenter={props.onHover}
    >
      {props.label}
    </div>
  ),
)

export const fileFields = {
  newHandle: Props.Handle,
  onNew: Props.Action,
  hoverNew: Props.Action,
  duplicateHandle: Props.Handle,
  duplicateDisabled: Nullable,
  onDuplicate: Props.Action,
  hoverDuplicate: Props.Action,
  deleteHandle: Props.Handle,
  deleteDisabled: Nullable,
  onDelete: Props.Action,
  hoverDelete: Props.Action,
}

export const FileMenuView = View.make("FileMenuView", fileFields, (props) => (
  <div role="menu" aria-label="File">
    <ItemView
      label="New document"
      handle={props.newHandle}
      onActivate={props.onNew}
      onHover={props.hoverNew}
    />
    <GuardedItemView
      label="Duplicate"
      handle={props.duplicateHandle}
      disabled={props.duplicateDisabled}
      onActivate={props.onDuplicate}
      onHover={props.hoverDuplicate}
    />
    <GuardedItemView
      label="Delete"
      handle={props.deleteHandle}
      disabled={props.deleteDisabled}
      onActivate={props.onDelete}
      onHover={props.hoverDelete}
    />
  </div>
))

export const editFields = {
  moveUpHandle: Props.Handle,
  moveUpDisabled: Nullable,
  onMoveUp: Props.Action,
  hoverMoveUp: Props.Action,
  moveDownHandle: Props.Handle,
  moveDownDisabled: Nullable,
  onMoveDown: Props.Action,
  hoverMoveDown: Props.Action,
}

export const EditMenuView = View.make("EditMenuView", editFields, (props) => (
  <div role="menu" aria-label="Edit">
    <GuardedItemView
      label="Move up"
      handle={props.moveUpHandle}
      disabled={props.moveUpDisabled}
      onActivate={props.onMoveUp}
      onHover={props.hoverMoveUp}
    />
    <GuardedItemView
      label="Move down"
      handle={props.moveDownHandle}
      disabled={props.moveDownDisabled}
      onActivate={props.onMoveDown}
      onHover={props.hoverMoveDown}
    />
  </div>
))

export const viewFields = {
  countsHandle: Props.Handle,
  countsChecked: Props.Reactive(Schema.String),
  onCounts: Props.Action,
  hoverCounts: Props.Action,
  sortHandle: Props.Handle,
  onSort: Props.Action,
  hoverSort: Props.Action,
}

export const ViewMenuView = View.make("ViewMenuView", viewFields, (props) => (
  <div role="menu" aria-label="View">
    <CheckItemView
      label="Word counts"
      handle={props.countsHandle}
      checked={props.countsChecked}
      onActivate={props.onCounts}
      onHover={props.hoverCounts}
    />
    <ItemView
      label="Sort by title"
      handle={props.sortHandle}
      onActivate={props.onSort}
      onHover={props.hoverSort}
    />
  </div>
))

export const OptionView = View.make(
  "DocumentOptionView",
  {
    title: Props.Reactive(Schema.String),
    detail: Props.Reactive(Schema.String),
    selected: Props.Reactive(Schema.String),
    onSelect: Props.Action,
  },
  (props) => (
    <li role="option" aria-label={props.title} aria-selected={props.selected} onClick={props.onSelect}>
      {props.title}
      <span class="detail">{props.detail}</span>
    </li>
  ),
)

export const ToolbarView = View.make(
  "ToolbarView",
  {
    fileButton: Props.Handle,
    editButton: Props.Handle,
    viewButton: Props.Handle,
    fileExpanded: Props.Reactive(Schema.String),
    editExpanded: Props.Reactive(Schema.String),
    viewExpanded: Props.Reactive(Schema.String),
    onFile: Props.Action,
    onEdit: Props.Action,
    onView: Props.Action,
    fileMenu: Props.Element,
    editMenu: Props.Element,
    viewMenu: Props.Element,
    rows: Props.Element,
    empty: Props.Reactive(Schema.String),
    status: Props.Reactive(Schema.String),
  },
  (props) => (
    <section class="documents">
      <h1>Documents</h1>
      <div role="toolbar" aria-label="Main" onPointerdown={Events.stop([])}>
        <button
          type="button"
          ref={props.fileButton}
          aria-haspopup="menu"
          aria-expanded={props.fileExpanded}
          onClick={props.onFile}
        >
          File
        </button>
        <button
          type="button"
          ref={props.editButton}
          aria-haspopup="menu"
          aria-expanded={props.editExpanded}
          onClick={props.onEdit}
        >
          Edit
        </button>
        <button
          type="button"
          ref={props.viewButton}
          aria-haspopup="menu"
          aria-expanded={props.viewExpanded}
          onClick={props.onView}
        >
          View
        </button>
        {props.fileMenu}
        {props.editMenu}
        {props.viewMenu}
      </div>
      <ul role="listbox" aria-label="Documents">
        {props.rows}
      </ul>
      <p class="empty">{props.empty}</p>
      <div role="status" aria-label="Document count">
        {props.status}
      </div>
    </section>
  ),
)
