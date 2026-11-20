import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { Folder, FsStore } from "./FsStore.ts"
import { hrefOf, navigation } from "./nav.ts"
import {
  CurrentLinkView,
  LeafView,
  NodeView,
  PlainLinkView,
  SubListView,
  TreeView,
} from "./TreeView.tsx"

const linkFields = { name: Schema.String, href: Schema.String, onClick: Props.Action }

const CurrentLink = View.taking(linkFields, (props) =>
  Effect.succeed({ name: props.name, href: props.href, onClick: props.onClick }),
)(CurrentLinkView)

const PlainLink = View.taking(linkFields, (props) =>
  Effect.succeed({ name: props.name, href: props.href, onClick: props.onClick }),
)(PlainLinkView)

const linksFor = Effect.fnUntraced(function* (
  segments: ReadonlyArray<string>,
  name: string,
  current: boolean,
) {
  const nav = yield* navigation
  const props = { name, href: hrefOf(segments), onClick: nav.go(segments) }

  return {
    current: yield* pipe(Reactive.succeed(current), Reactive.when(CurrentLink, props)),
    plain: yield* pipe(Reactive.succeed(!current), Reactive.when(PlainLink, props)),
  }
})

const nodeFields = {
  folder: Props.Reactive(Folder),
  path: Schema.Array(Schema.String),
  open: Schema.Int,
}

const listFields = {
  parent: Schema.Int,
  path: Schema.Array(Schema.String),
  open: Schema.Int,
}

const Node4 = View.taking(
  nodeFields,
  Effect.fnUntraced(function* (props) {
    const me = yield* props.folder.get
    const links = yield* linksFor([...props.path, me.name], me.name, me.id === props.open)

    return { current: links.current, plain: links.plain }
  }),
)(LeafView)

const List3 = View.taking(
  listFields,
  Effect.fnUntraced(function* (props) {
    const store = yield* FsStore

    return {
      items: yield* pipe(
        Reactive.map(store.select.folders, (all) =>
          all.filter((found) => found.parent === props.parent),
        ),
        Reactive.mapBy(
          (found: Folder) => String(found.id),
          Node4,
          (found) => ({ folder: found, path: props.path, open: props.open }),
        ),
      ),
    }
  }),
)(SubListView)

const Node3 = View.taking(
  nodeFields,
  Effect.fnUntraced(function* (props) {
    const store = yield* FsStore
    const me = yield* props.folder.get
    const path = [...props.path, me.name]
    const links = yield* linksFor(path, me.name, me.id === props.open)

    return {
      current: links.current,
      plain: links.plain,
      kids: yield* pipe(
        Reactive.map(store.select.folders, (all) => all.some((found) => found.parent === me.id)),
        Reactive.when(List3, { parent: me.id, path, open: props.open }),
      ),
    }
  }),
)(NodeView)

const List2 = View.taking(
  listFields,
  Effect.fnUntraced(function* (props) {
    const store = yield* FsStore

    return {
      items: yield* pipe(
        Reactive.map(store.select.folders, (all) =>
          all.filter((found) => found.parent === props.parent),
        ),
        Reactive.mapBy(
          (found: Folder) => String(found.id),
          Node3,
          (found) => ({ folder: found, path: props.path, open: props.open }),
        ),
      ),
    }
  }),
)(SubListView)

const Node2 = View.taking(
  nodeFields,
  Effect.fnUntraced(function* (props) {
    const store = yield* FsStore
    const me = yield* props.folder.get
    const path = [...props.path, me.name]
    const links = yield* linksFor(path, me.name, me.id === props.open)

    return {
      current: links.current,
      plain: links.plain,
      kids: yield* pipe(
        Reactive.map(store.select.folders, (all) => all.some((found) => found.parent === me.id)),
        Reactive.when(List2, { parent: me.id, path, open: props.open }),
      ),
    }
  }),
)(NodeView)

const List1 = View.taking(
  listFields,
  Effect.fnUntraced(function* (props) {
    const store = yield* FsStore

    return {
      items: yield* pipe(
        Reactive.map(store.select.folders, (all) =>
          all.filter((found) => found.parent === props.parent),
        ),
        Reactive.mapBy(
          (found: Folder) => String(found.id),
          Node2,
          (found) => ({ folder: found, path: props.path, open: props.open }),
        ),
      ),
    }
  }),
)(SubListView)

const Node1 = View.taking(
  nodeFields,
  Effect.fnUntraced(function* (props) {
    const store = yield* FsStore
    const me = yield* props.folder.get
    const path = [...props.path, me.name]
    const links = yield* linksFor(path, me.name, me.id === props.open)

    return {
      current: links.current,
      plain: links.plain,
      kids: yield* pipe(
        Reactive.map(store.select.folders, (all) => all.some((found) => found.parent === me.id)),
        Reactive.when(List1, { parent: me.id, path, open: props.open }),
      ),
    }
  }),
)(NodeView)

const List0 = View.taking(
  listFields,
  Effect.fnUntraced(function* (props) {
    const store = yield* FsStore

    return {
      items: yield* pipe(
        Reactive.map(store.select.folders, (all) =>
          all.filter((found) => found.parent === props.parent),
        ),
        Reactive.mapBy(
          (found: Folder) => String(found.id),
          Node1,
          (found) => ({ folder: found, path: props.path, open: props.open }),
        ),
      ),
    }
  }),
)(SubListView)

export const Tree = View.taking(
  { open: Schema.Int },
  Effect.fnUntraced(function* (props) {
    const links = yield* linksFor([], "Home", props.open === 0)

    return {
      current: links.current,
      plain: links.plain,
      items: yield* View.child(List0, { parent: 0, path: [], open: props.open }),
    }
  }),
)(TreeView)
