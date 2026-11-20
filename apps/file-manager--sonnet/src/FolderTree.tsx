import { Effect, Schema } from "effect"
import { For, Props, Reactive, Router, Show, compose, withProps } from "spar"
import type { View } from "spar"
import { childIds, hrefOf, segmentsOf } from "./domain.ts"
import { FilesStore } from "./FilesStore.ts"
import { navigation } from "./routes.ts"

const withNode = Effect.fnUntraced(function* (props: {
  readonly id: Reactive.Reactive<number>
  readonly currentId: number
}) {
  const store = yield* FilesStore
  const nav = yield* navigation()
  const id = yield* props.id.get
  const folders = yield* store.select.folders.get
  const segments = segmentsOf(folders, id)
  const link = nav.link(segments)
  const kids = Reactive.map(store.select.folders, (now) => childIds(now, id))

  return {
    name: segments[segments.length - 1] ?? "Home",
    href: hrefOf(segments),
    onClick: link.onClick,
    current: props.currentId === id ? "page" : undefined,
    kids,
    hasKids: Reactive.map(kids, (list) => list.length > 0),
  }
})

export const FolderNode: View.Component<
  {
    readonly id: Reactive.Reactive<number>
    readonly currentId: number
  },
  never,
  FilesStore | Router.Router
> = compose(
  withProps({ id: Props.Reactive(Schema.Int), currentId: Schema.Int }),
  withNode,
)((props) => (
  <li>
    <a href={props.href} onClick={props.onClick} aria-current={props.current}>
      {props.name}
    </a>
    <Show when={props.hasKids}>
      <ul>
        <For each={props.kids} by={(id) => String(id)}>
          {(id) => <FolderNode id={id} currentId={props.currentId} />}
        </For>
      </ul>
    </Show>
  </li>
))

const withTree = Effect.fnUntraced(function* (props: { readonly currentId: number }) {
  const store = yield* FilesStore
  const nav = yield* navigation()
  const link = nav.link([])

  return {
    homeClick: link.onClick,
    homeCurrent: props.currentId === 0 ? "page" : undefined,
    kids: Reactive.map(store.select.folders, (now) => childIds(now, 0)),
  }
})

export const FolderTree = compose(
  withProps({ currentId: Schema.Int }),
  withTree,
)((props) => (
  <nav aria-label="Folders">
    <a href="/f/" onClick={props.homeClick} aria-current={props.homeCurrent}>
      Home
    </a>
    <ul>
      <For each={props.kids} by={(id) => String(id)}>
        {(id) => <FolderNode id={id} currentId={props.currentId} />}
      </For>
    </ul>
  </nav>
))
