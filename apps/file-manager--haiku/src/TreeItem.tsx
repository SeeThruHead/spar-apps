import { Schema } from "effect"
import { For, Props, Reactive, Show, View, compose, withHandlers, withProps } from "spar"
import { FolderNode, addressOf } from "./files.ts"
import type { Folder } from "./files.ts"

type TreeProps = {
  readonly name: string
  readonly parent: ReadonlyArray<string>
  readonly folder: Reactive.Reactive<Folder>
  readonly open: Reactive.Reactive<string>
}

export const TreeItem: View.Component<TreeProps> = compose(
  withProps({
    name: Schema.String,
    parent: Schema.Array(Schema.String),
    folder: Props.Reactive(FolderNode),
    open: Props.Reactive(Schema.String),
  }),
  withHandlers((props) => {
    const below = [...props.parent, props.name]
    const href = addressOf(below)
    return {
      href,
      below,
      current: Reactive.map(props.open, (open) => (open === href ? "page" : undefined)),
      kids: Reactive.map(props.folder, (now) => now.folders),
      hasKids: Reactive.map(props.folder, (now) => now.folders.length > 0),
    }
  }),
)((props) => (
  <li>
    <a href={props.href} aria-current={props.current}>
      {props.name}
    </a>
    <Show when={props.hasKids}>
      <ul>
        <For each={props.kids} by={(child) => child.name}>
          {(child, key) => (
            <TreeItem name={key} parent={props.below} folder={child} open={props.open} />
          )}
        </For>
      </ul>
    </Show>
  </li>
))
