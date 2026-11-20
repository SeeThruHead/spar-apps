import { Effect, pipe } from "effect"
import { Events, Handle, Reactive, View } from "spar"
import { DocumentsStore } from "./DocumentsStore.ts"
import type { Facts, Menu, Row } from "./DocumentsStore.ts"
import {
  EditMenuView,
  FileMenuView,
  OptionView,
  ToolbarView,
  ViewMenuView,
  editFields,
  fileFields,
  viewFields,
} from "./ToolbarView.tsx"

const at = <A>(list: ReadonlyArray<A>, index: number): A | undefined =>
  list.find((_, position) => position === index)

const alwaysEnabled = (): boolean => false

const noSelection = (facts: Facts): boolean => !facts.hasSelection

const aboveBlocked = (facts: Facts): boolean => !facts.hasSelection || facts.isFirst

const belowBlocked = (facts: Facts): boolean => !facts.hasSelection || facts.isLast

const FileMenu = View.taking(fileFields, (outer) => Effect.succeed(outer))(FileMenuView)

const EditMenu = View.taking(editFields, (outer) => Effect.succeed(outer))(EditMenuView)

const ViewMenu = View.taking(viewFields, (outer) => Effect.succeed(outer))(ViewMenuView)

export const Toolbar = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* DocumentsStore

    const fileButton = yield* Handle.make
    const editButton = yield* Handle.make
    const viewButton = yield* Handle.make
    const newItem = yield* Handle.make
    const duplicateItem = yield* Handle.make
    const deleteItem = yield* Handle.make
    const moveUpItem = yield* Handle.make
    const moveDownItem = yield* Handle.make
    const countsItem = yield* Handle.make
    const sortItem = yield* Handle.make

    const buttons = { File: fileButton, Edit: editButton, View: viewButton }

    const firsts = { File: newItem, Edit: moveUpItem, View: countsItem }

    const items = {
      File: [
        { handle: newItem, run: store.commands.documentAdded(), disabled: alwaysEnabled },
        {
          handle: duplicateItem,
          run: store.commands.documentDuplicated(),
          disabled: noSelection,
        },
        { handle: deleteItem, run: store.commands.documentDeleted(), disabled: noSelection },
      ],
      Edit: [
        { handle: moveUpItem, run: store.commands.documentMovedUp(), disabled: aboveBlocked },
        {
          handle: moveDownItem,
          run: store.commands.documentMovedDown(),
          disabled: belowBlocked,
        },
      ],
      View: [
        { handle: countsItem, run: store.commands.countsToggled(), disabled: alwaysEnabled },
        { handle: sortItem, run: store.commands.sortedByTitle(), disabled: alwaysEnabled },
      ],
    }

    const activate = (menu: Menu, index: number) =>
      Effect.gen(function* () {
        const facts = yield* store.select.facts.get
        const picked = at(items[menu], index)
        if (picked === undefined || picked.disabled(facts)) {
          return
        }
        yield* picked.run
        yield* store.commands.menuClosed()
        yield* Handle.focus(buttons[menu])
      })

    const hover = (menu: Menu, index: number) =>
      Effect.gen(function* () {
        const picked = at(items[menu], index)
        if (picked === undefined) {
          return
        }
        yield* store.commands.highlightSet(index)
        yield* Handle.focus(picked.handle)
      })

    const toggle = (menu: Menu) =>
      Effect.gen(function* () {
        const open = yield* store.select.openMenu.get
        if (open === menu) {
          yield* store.commands.menuClosed()
          return
        }
        yield* store.commands.menuOpened(menu)
        yield* Handle.focus(firsts[menu])
      })

    const keyed = (key: string) =>
      Effect.gen(function* () {
        const menu = yield* store.select.openMenu.get
        const index = yield* store.select.highlighted.get
        if (menu === null || index === null) {
          return
        }
        const count = items[menu].length
        if (key === "Escape") {
          yield* store.commands.menuClosed()
          yield* Handle.focus(buttons[menu])
          return
        }
        if (key === "ArrowDown") {
          yield* hover(menu, (index + 1) % count)
          return
        }
        if (key === "ArrowUp") {
          yield* hover(menu, (index - 1 + count) % count)
          return
        }
        if (key === "Enter" || key === " ") {
          yield* activate(menu, index)
        }
      })

    const closeIfOpen = Effect.gen(function* () {
      const menu = yield* store.select.openMenu.get
      if (menu === null) {
        return
      }
      yield* store.commands.menuClosed()
    })

    yield* Events.onDocument("keydown", (event) => keyed(event.key))
    yield* Events.onDocument("pointerdown", () => closeIfOpen)

    const menuOpen = (menu: Menu) => Reactive.map(store.select.openMenu, (open) => open === menu)

    const expanded = (menu: Menu) =>
      Reactive.map(store.select.openMenu, (open): string => (open === menu ? "true" : "false"))

    const disabledWhen = (blocked: (facts: Facts) => boolean) =>
      Reactive.map(store.select.facts, (facts): string | null => (blocked(facts) ? "true" : null))

    const countsChecked = Reactive.map(store.select.showCounts, (on): string =>
      on ? "true" : "false",
    )

    const fileMenu = yield* pipe(
      menuOpen("File"),
      Reactive.when(FileMenu, {
        newHandle: newItem,
        onNew: activate("File", 0),
        hoverNew: hover("File", 0),
        duplicateHandle: duplicateItem,
        duplicateDisabled: disabledWhen(noSelection),
        onDuplicate: activate("File", 1),
        hoverDuplicate: hover("File", 1),
        deleteHandle: deleteItem,
        deleteDisabled: disabledWhen(noSelection),
        onDelete: activate("File", 2),
        hoverDelete: hover("File", 2),
      }),
    )

    const editMenu = yield* pipe(
      menuOpen("Edit"),
      Reactive.when(EditMenu, {
        moveUpHandle: moveUpItem,
        moveUpDisabled: disabledWhen(aboveBlocked),
        onMoveUp: activate("Edit", 0),
        hoverMoveUp: hover("Edit", 0),
        moveDownHandle: moveDownItem,
        moveDownDisabled: disabledWhen(belowBlocked),
        onMoveDown: activate("Edit", 1),
        hoverMoveDown: hover("Edit", 1),
      }),
    )

    const viewMenu = yield* pipe(
      menuOpen("View"),
      Reactive.when(ViewMenu, {
        countsHandle: countsItem,
        countsChecked,
        onCounts: activate("View", 0),
        hoverCounts: hover("View", 0),
        sortHandle: sortItem,
        onSort: activate("View", 1),
        hoverSort: hover("View", 1),
      }),
    )

    const rows = yield* pipe(
      store.select.rows,
      Reactive.mapBy(
        (row: Row) => String(row.id),
        OptionView,
        (row, id) => ({
          title: Reactive.map(row, (now) => now.title),
          detail: Reactive.map(row, (now) => now.detail),
          selected: Reactive.map(row, (now): string => (now.selected ? "true" : "false")),
          onSelect: store.commands.documentSelected(Number(id)),
        }),
      ),
    )

    return {
      fileButton,
      editButton,
      viewButton,
      fileExpanded: expanded("File"),
      editExpanded: expanded("Edit"),
      viewExpanded: expanded("View"),
      onFile: toggle("File"),
      onEdit: toggle("Edit"),
      onView: toggle("View"),
      fileMenu,
      editMenu,
      viewMenu,
      rows,
      empty: Reactive.map(store.select.docs, (docs): string =>
        docs.length === 0 ? "No documents" : "",
      ),
      status: Reactive.map(store.select.docs, (docs): string =>
        docs.length === 1 ? "1 document" : `${docs.length} documents`,
      ),
    }
  }),
)(ToolbarView)
