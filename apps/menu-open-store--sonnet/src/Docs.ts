import { Effect, Schema, Stream, pipe } from "effect"
import { Events, Handle, Reactive, View } from "spar"
import { DocsStore } from "./DocsStore.ts"
import {
  type Doc,
  boolText,
  indexOfLabel,
  isCheck,
  menuLabels,
  wordsText,
} from "./domain.ts"
import {
  DocRowView,
  MenuCheckView,
  MenuItemView,
  MenuPanelView,
  RootView,
  ToolbarMenuView,
  panelFields,
  rowFields,
} from "./DocsView.tsx"

type Focusable = Effect.Success<typeof Handle.make>

const focusLater = (handle: Focusable) =>
  Effect.andThen(Effect.sleep("20 millis"), Handle.focus(handle)).pipe(Effect.ignore)

const disabledFlag = (labels: ReadonlyArray<string>, label: string): "true" | undefined =>
  labels.includes(label) ? "true" : undefined

const rowProps = Effect.fnUntraced(function* ({ label }: { readonly label: string }) {
  const store = yield* DocsStore
  const handle = yield* Handle.make
  const highlighted = Reactive.map(store.select.highlightedLabel, (current) => current === label)

  yield* Effect.forkScoped(
    Stream.runForEach(
      Stream.filter(highlighted.changes, (on) => on),
      () => focusLater(handle),
    ),
  )

  return {
    label,
    handle,
    disabled: Reactive.map(store.select.disabled, (labels) => disabledFlag(labels, label)),
    onActivate: store.commands.itemActivated(label),
    onHover: store.commands.highlightSet(indexOfLabel(label)),
  }
})

const MenuItem = View.taking({ label: Schema.String }, rowProps)(MenuItemView)

const MenuCheck = View.taking(
  { label: Schema.String },
  Effect.fnUntraced(function* (outer: { readonly label: string }) {
    const store = yield* DocsStore
    const base = yield* rowProps(outer)

    return { ...base, checked: Reactive.map(store.select.showCounts, boolText) }
  }),
)(MenuCheckView)

const MenuPanel = View.taking(
  panelFields,
  Effect.fnUntraced(function* ({ menu, label }) {
    const store = yield* DocsStore
    const labels = menuLabels[menu]

    const checks = yield* pipe(
      Reactive.succeed(labels.filter((each) => isCheck(each))),
      Reactive.mapBy(
        (each: string) => each,
        MenuCheck,
        (_each, key) => ({ label: key }),
      ),
    )
    const items = yield* pipe(
      Reactive.succeed(labels.filter((each) => !isCheck(each))),
      Reactive.mapBy(
        (each: string) => each,
        MenuItem,
        (_each, key) => ({ label: key }),
      ),
    )

    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") return [Events.cancel(event), store.commands.escaped()]
      if (event.key === "ArrowDown") return [Events.cancel(event), store.commands.highlightMoved(1)]
      if (event.key === "ArrowUp") return [Events.cancel(event), store.commands.highlightMoved(-1)]
      if (event.key === "Home") return [Events.cancel(event), store.commands.highlightSet(0)]
      if (event.key === "End") {
        return [Events.cancel(event), store.commands.highlightSet(labels.length - 1)]
      }
      if (event.key === "Enter" || event.key === " ") {
        return [Events.cancel(event), store.commands.highlightActivated()]
      }
      return []
    }

    return { label, checks, items, onKeydown }
  }),
)(MenuPanelView)

const ToolbarMenu = View.taking(
  panelFields,
  Effect.fnUntraced(function* ({ menu, label }) {
    const store = yield* DocsStore
    const handle = yield* Handle.make

    yield* Effect.forkScoped(
      Stream.runForEach(
        Stream.filter(Stream.drop(store.select.restore.changes, 1), (restored) => restored === menu),
        () => focusLater(handle),
      ),
    )

    return {
      label,
      handle,
      expanded: Reactive.map(store.select.menu, (open) => boolText(open === menu)),
      onToggle: store.commands.menuToggled(menu),
      panel: yield* pipe(
        Reactive.map(store.select.menu, (open) => open === menu),
        Reactive.when(MenuPanel, { menu, label }),
      ),
    }
  }),
)(ToolbarMenuView)

const DocRow = View.taking(
  rowFields,
  Effect.fnUntraced(function* ({ id, doc }) {
    const store = yield* DocsStore
    const shown = yield* Reactive.zip(doc, store.select.showCounts)

    return {
      title: Reactive.map(doc, (now) => now.title),
      words: Reactive.map(shown, ([now, on]) => (on ? wordsText(now.words) : "")),
      selected: Reactive.map(store.select.selectedKey, (key) => boolText(key === id)),
      onSelect: store.commands.selected(Number(id)),
    }
  }),
)(DocRowView)

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* DocsStore

    yield* Events.onDocument("click", () => store.commands.menuClosed())

    return {
      file: yield* View.child(ToolbarMenu, { menu: "file", label: "File" }),
      edit: yield* View.child(ToolbarMenu, { menu: "edit", label: "Edit" }),
      view: yield* View.child(ToolbarMenu, { menu: "view", label: "View" }),
      documents: yield* pipe(
        store.select.documents,
        Reactive.mapBy(
          (doc: Doc) => String(doc.id),
          DocRow,
          (doc, id) => ({ id, doc }),
        ),
      ),
      empty: store.select.emptyText,
      count: store.select.countText,
    }
  }),
)(RootView)
