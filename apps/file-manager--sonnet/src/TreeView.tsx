import { Schema } from "effect"
import { Events, Props, View } from "spar"

export const CurrentLinkView = View.make(
  "CurrentLinkView",
  { name: Schema.String, href: Schema.String, onClick: Props.Action },
  (props) => (
    <a href={props.href} aria-current="page" onClick={Events.prevent(props.onClick)}>
      {props.name}
    </a>
  ),
)

export const PlainLinkView = View.make(
  "PlainLinkView",
  { name: Schema.String, href: Schema.String, onClick: Props.Action },
  (props) => (
    <a href={props.href} onClick={Events.prevent(props.onClick)}>
      {props.name}
    </a>
  ),
)

export const TreeView = View.make(
  "TreeView",
  { current: Props.Element, plain: Props.Element, items: Props.Element },
  (props) => (
    <nav aria-label="Folders">
      <div class="home-link">
        {props.current}
        {props.plain}
      </div>
      {props.items}
    </nav>
  ),
)

export const SubListView = View.make("SubListView", { items: Props.Element }, (props) => (
  <ul>{props.items}</ul>
))

export const NodeView = View.make(
  "NodeView",
  { current: Props.Element, plain: Props.Element, kids: Props.Element },
  (props) => (
    <li>
      {props.current}
      {props.plain}
      {props.kids}
    </li>
  ),
)

export const LeafView = View.make(
  "LeafView",
  { current: Props.Element, plain: Props.Element },
  (props) => (
    <li>
      {props.current}
      {props.plain}
    </li>
  ),
)
