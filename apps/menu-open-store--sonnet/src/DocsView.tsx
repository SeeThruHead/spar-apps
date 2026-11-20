import { Schema } from "effect"
import { Events, Props, View } from "spar"
import { Doc, MenuName } from "./domain.ts"

const Flag = Schema.Literals(["true", "false"])

export const RootView = View.make(
  "RootView",
  {
    file: Props.Element,
    edit: Props.Element,
    view: Props.Element,
    documents: Props.Element,
    empty: Props.Reactive(Schema.String),
    count: Props.Reactive(Schema.String),
  },
  (props) => (
    <main>
      <h1>Documents</h1>
      <div class="toolbar" role="toolbar" aria-label="Main" onClick={Events.stop([])}>
        {props.file}
        {props.edit}
        {props.view}
      </div>
      <ul class="documents" role="listbox" aria-label="Documents">
        {props.documents}
      </ul>
      <p class="empty">{props.empty}</p>
      <div role="status" aria-label="Document count">
        {props.count}
      </div>
    </main>
  ),
)

export const DocRowView = View.make(
  "DocRowView",
  {
    title: Props.Reactive(Schema.String),
    words: Props.Reactive(Schema.String),
    selected: Props.Reactive(Flag),
    onSelect: Props.Action,
  },
  (props) => (
    <li role="option" aria-label={props.title} aria-selected={props.selected} onClick={props.onSelect}>
      <span class="title">{props.title}</span> <span class="words">{props.words}</span>
    </li>
  ),
)

export const ToolbarMenuView = View.make(
  "ToolbarMenuView",
  {
    label: Schema.String,
    handle: Props.Handle,
    expanded: Props.Reactive(Flag),
    onToggle: Props.Action,
    panel: Props.Element,
  },
  (props) => (
    <div class="menu-wrap">
      <button
        type="button"
        ref={props.handle}
        aria-haspopup="menu"
        aria-expanded={props.expanded}
        onClick={props.onToggle}
      >
        {props.label}
      </button>
      {props.panel}
    </div>
  ),
)

export const MenuPanelView = View.make(
  "MenuPanelView",
  {
    label: Schema.String,
    checks: Props.Element,
    items: Props.Element,
    onKeydown: Props.Handler("keydown"),
  },
  (props) => (
    <div class="menu" role="menu" aria-label={props.label} onKeydown={props.onKeydown}>
      {props.checks}
      {props.items}
    </div>
  ),
)

export const MenuItemView = View.make(
  "MenuItemView",
  {
    label: Schema.String,
    handle: Props.Handle,
    disabled: Props.Reactive(Schema.UndefinedOr(Schema.Literal("true"))),
    onActivate: Props.Action,
    onHover: Props.Action,
  },
  (props) => (
    <button
      type="button"
      class="menu-item"
      role="menuitem"
      ref={props.handle}
      aria-disabled={props.disabled}
      onClick={props.onActivate}
      onMouseover={props.onHover}
    >
      {props.label}
    </button>
  ),
)

export const MenuCheckView = View.make(
  "MenuCheckView",
  {
    label: Schema.String,
    handle: Props.Handle,
    disabled: Props.Reactive(Schema.UndefinedOr(Schema.Literal("true"))),
    checked: Props.Reactive(Flag),
    onActivate: Props.Action,
    onHover: Props.Action,
  },
  (props) => (
    <button
      type="button"
      class="menu-item"
      role="menuitemcheckbox"
      ref={props.handle}
      aria-checked={props.checked}
      aria-disabled={props.disabled}
      onClick={props.onActivate}
      onMouseover={props.onHover}
    >
      {props.label}
    </button>
  ),
)

export const rowFields = { id: Schema.String, doc: Props.Reactive(Doc) }

export const panelFields = { menu: MenuName, label: Schema.String }
