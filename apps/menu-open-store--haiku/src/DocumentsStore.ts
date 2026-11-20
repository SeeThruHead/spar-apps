import { Option, Schema } from "effect"
import { Store } from "spar"

export const Doc = Schema.Struct({
  id: Schema.Finite,
  title: Schema.String,
  words: Schema.Finite,
})

export type Doc = typeof Doc.Type

export const Menu = Schema.Literals(["File", "Edit", "View"])

export type Menu = typeof Menu.Type

export const Facts = Schema.Struct({
  hasSelection: Schema.Boolean,
  isFirst: Schema.Boolean,
  isLast: Schema.Boolean,
})

export type Facts = typeof Facts.Type

export const Row = Schema.Struct({
  id: Schema.Finite,
  title: Schema.String,
  detail: Schema.String,
  selected: Schema.Boolean,
})

export type Row = typeof Row.Type

const State = Schema.Struct({
  docs: Schema.Array(Doc),
  selected: Schema.NullOr(Schema.Finite),
  showCounts: Schema.Boolean,
  openMenu: Schema.NullOr(Menu),
  highlighted: Schema.NullOr(Schema.Finite),
  nextId: Schema.Finite,
})

type State = typeof State.Type

const initialState: State = {
  docs: [
    { id: 1, title: "Meeting notes", words: 120 },
    { id: 2, title: "Budget 2026", words: 45 },
    { id: 3, title: "Trip plan", words: 300 },
  ],
  selected: 1,
  showCounts: false,
  openMenu: null,
  highlighted: null,
  nextId: 4,
}

const indexOfSelected = (state: State): number =>
  state.docs.findIndex((doc) => doc.id === state.selected)

const selectedDoc = (state: State): Option.Option<Doc> =>
  Option.fromNullishOr(state.docs.find((doc) => doc.id === state.selected))

const freeNumber = (docs: ReadonlyArray<Doc>, n: number): number =>
  docs.some((doc) => doc.title === `Untitled ${n}`) ? freeNumber(docs, n + 1) : n

const swapped = (docs: ReadonlyArray<Doc>, from: number, to: number): Array<Doc> => {
  const moving = docs.find((_, index) => index === from)
  const other = docs.find((_, index) => index === to)
  return moving === undefined || other === undefined
    ? [...docs]
    : docs.map((doc, index) => (index === from ? other : index === to ? moving : doc))
}

const wordsText = (words: number): string => (words === 1 ? "1 word" : `${words} words`)

const factsOf = (state: State): Facts => {
  const at = indexOfSelected(state)
  return {
    hasSelection: at >= 0,
    isFirst: at === 0,
    isLast: at >= 0 && at === state.docs.length - 1,
  }
}

export class DocumentsStore extends Store.Tag<DocumentsStore>()("toolbar-docs", {
  state: State,
  initialState,
  actions: {
    menuOpened: Store.action(Menu, (state: State, menu: Menu): State => ({
      ...state,
      openMenu: menu,
      highlighted: 0,
    })),
    menuClosed: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, openMenu: null, highlighted: null }),
    ),
    highlightSet: Store.action(Schema.Finite, (state: State, index: number): State => ({
      ...state,
      highlighted: index,
    })),
    documentSelected: Store.action(Schema.Finite, (state: State, id: number): State => ({
      ...state,
      selected: id,
    })),
    documentAdded: Store.action(Schema.Void, (state: State): State => {
      const id = state.nextId
      const doc: Doc = { id, title: `Untitled ${freeNumber(state.docs, 1)}`, words: 0 }
      return { ...state, docs: [...state.docs, doc], selected: id, nextId: id + 1 }
    }),
    documentDuplicated: Store.action(Schema.Void, (state: State): State =>
      Option.match(selectedDoc(state), {
        onNone: (): State => state,
        onSome: (original): State => {
          const copy: Doc = {
            id: state.nextId,
            title: `${original.title} copy`,
            words: original.words,
          }
          const at = indexOfSelected(state)
          return {
            ...state,
            docs: [...state.docs.slice(0, at + 1), copy, ...state.docs.slice(at + 1)],
            selected: copy.id,
            nextId: state.nextId + 1,
          }
        },
      }),
    ),
    documentDeleted: Store.action(Schema.Void, (state: State): State =>
      Option.match(selectedDoc(state), {
        onNone: (): State => state,
        onSome: (gone): State => {
          const at = indexOfSelected(state)
          const docs = state.docs.filter((doc) => doc.id !== gone.id)
          const next = docs.find((_, index) => index === Math.min(at, docs.length - 1))
          return { ...state, docs, selected: next === undefined ? null : next.id }
        },
      }),
    ),
    documentMovedUp: Store.action(Schema.Void, (state: State): State => {
      const at = indexOfSelected(state)
      return at < 1 ? state : { ...state, docs: swapped(state.docs, at, at - 1) }
    }),
    documentMovedDown: Store.action(Schema.Void, (state: State): State => {
      const at = indexOfSelected(state)
      return at < 0 || at >= state.docs.length - 1
        ? state
        : { ...state, docs: swapped(state.docs, at, at + 1) }
    }),
    countsToggled: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      showCounts: !state.showCounts,
    })),
    sortedByTitle: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      docs: [...state.docs].sort((a, b) =>
        a.title.localeCompare(b.title, undefined, { sensitivity: "base" }),
      ),
    })),
  },
  selectors: {
    docs: Store.selector(Schema.Array(Doc), (state: State) => state.docs),
    rows: Store.selector(Schema.Array(Row), (state: State) =>
      state.docs.map((doc) => ({
        id: doc.id,
        title: doc.title,
        detail: state.showCounts ? wordsText(doc.words) : "",
        selected: doc.id === state.selected,
      })),
    ),
    selected: Store.selector(Schema.NullOr(Schema.Finite), (state: State) => state.selected),
    showCounts: Store.selector(Schema.Boolean, (state: State) => state.showCounts),
    openMenu: Store.selector(Schema.NullOr(Menu), (state: State) => state.openMenu),
    highlighted: Store.selector(Schema.NullOr(Schema.Finite), (state: State) => state.highlighted),
    facts: Store.selector(Facts, (state: State) => factsOf(state)),
  },
}) {}
