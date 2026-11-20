import { Effect, Schema } from "effect"
import { View } from "spar"
import { FolderMain, NotFoundMain } from "./FolderMain.ts"
import { FsStore, resolve } from "./FsStore.ts"
import { navigation } from "./nav.ts"
import { EmptyView, PageView } from "./PagesView.tsx"
import { Tree } from "./Tree.ts"

const shown = Effect.fnUntraced(function* (segments: ReadonlyArray<string>) {
  const store = yield* FsStore
  const state = yield* store.select.fs.get
  const found = resolve(state.folders, segments)
  const tree = yield* View.child(Tree, { open: found ?? -1 })

  if (found === null) {
    return {
      tree,
      main: yield* View.child(NotFoundMain, {
        text: `There is no folder at /f/${segments.join("/")}.`,
      }),
    }
  }

  return { tree, main: yield* View.child(FolderMain, { folderId: found, path: segments }) }
})

export const Page0 = View.connect(() => shown([]))(PageView)

export const Page1 = View.taking({ s1: Schema.String }, (props) => shown([props.s1]))(PageView)

export const Page2 = View.taking({ s1: Schema.String, s2: Schema.String }, (props) =>
  shown([props.s1, props.s2]),
)(PageView)

export const Page3 = View.taking(
  { s1: Schema.String, s2: Schema.String, s3: Schema.String },
  (props) => shown([props.s1, props.s2, props.s3]),
)(PageView)

export const Page4 = View.taking(
  { s1: Schema.String, s2: Schema.String, s3: Schema.String, s4: Schema.String },
  (props) => shown([props.s1, props.s2, props.s3, props.s4]),
)(PageView)

export const MissingPage = View.connect(
  Effect.fnUntraced(function* () {
    const tree = yield* View.child(Tree, { open: -1 })

    return {
      tree,
      main: yield* View.child(NotFoundMain, {
        text: `There is no folder at ${decodeURIComponent(globalThis.location.pathname)}.`,
      }),
    }
  }),
)(PageView)

export const HomeRedirect = View.connect(
  Effect.fnUntraced(function* () {
    const nav = yield* navigation

    yield* nav.replace([])

    return {}
  }),
)(EmptyView)
