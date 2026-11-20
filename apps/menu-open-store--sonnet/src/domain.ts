import { Schema } from "effect"

export const Doc = Schema.Struct({
  id: Schema.Int,
  title: Schema.String,
  words: Schema.Int,
})

export type Doc = typeof Doc.Type

export const MenuName = Schema.Literals(["file", "edit", "view"])

export type MenuName = typeof MenuName.Type

export const State = Schema.Struct({
  documents: Schema.Array(Doc),
  selected: Schema.NullOr(Schema.Int),
  nextId: Schema.Int,
  showCounts: Schema.Boolean,
  menu: Schema.NullOr(MenuName),
  highlighted: Schema.Int,
  restore: Schema.NullOr(MenuName),
})

export type State = typeof State.Type

export const initialState: State = {
  documents: [
    { id: 1, title: "Meeting notes", words: 120 },
    { id: 2, title: "Budget 2026", words: 45 },
    { id: 3, title: "Trip plan", words: 300 },
  ],
  selected: 1,
  nextId: 4,
  showCounts: false,
  menu: null,
  highlighted: 0,
  restore: null,
}

export const menuLabels: Record<MenuName, ReadonlyArray<string>> = {
  file: ["New document", "Duplicate", "Delete"],
  edit: ["Move up", "Move down"],
  view: ["Word counts", "Sort by title"],
}

export const checkLabel = "Word counts"

export const isCheck = (label: string): boolean => label === checkLabel

export const boolText = (on: boolean): "true" | "false" => (on ? "true" : "false")

export const labelsOf = (menu: MenuName | null): ReadonlyArray<string> =>
  menu === null ? [] : menuLabels[menu]

export const indexOfLabel = (label: string): number =>
  Object.values(menuLabels)
    .map((labels) => labels.indexOf(label))
    .find((index) => index >= 0) ?? 0

export const highlightedLabel = (state: State): string =>
  labelsOf(state.menu)[state.highlighted] ?? ""

const selectedIndex = (state: State): number =>
  state.documents.findIndex((doc) => doc.id === state.selected)

export const disabledLabels = (state: State): ReadonlyArray<string> => {
  const index = selectedIndex(state)
  const none = index < 0
  const first = index === 0
  const last = index === state.documents.length - 1
  return [
    ...(none ? ["Duplicate", "Delete"] : []),
    ...(none || first ? ["Move up"] : []),
    ...(none || last ? ["Move down"] : []),
  ]
}

export const wordsText = (words: number): string => (words === 1 ? "1 word" : `${words} words`)

export const countText = (count: number): string =>
  count === 1 ? "1 document" : `${count} documents`

const untitled = (documents: ReadonlyArray<Doc>): string => {
  const taken = new Set(documents.map((doc) => doc.title))
  const number =
    Array.from({ length: documents.length + 1 }, (_, index) => index + 1).find(
      (candidate) => !taken.has(`Untitled ${candidate}`),
    ) ?? documents.length + 1
  return `Untitled ${number}`
}

const newDocument = (state: State): State => {
  const doc: Doc = { id: state.nextId, title: untitled(state.documents), words: 0 }
  return {
    ...state,
    documents: [...state.documents, doc],
    selected: doc.id,
    nextId: state.nextId + 1,
  }
}

const duplicate = (state: State): State => {
  const index = selectedIndex(state)
  const original = state.documents[index]
  if (original === undefined) return state
  const copy: Doc = { id: state.nextId, title: `${original.title} copy`, words: original.words }
  return {
    ...state,
    documents: [
      ...state.documents.slice(0, index + 1),
      copy,
      ...state.documents.slice(index + 1),
    ],
    selected: copy.id,
    nextId: state.nextId + 1,
  }
}

const remove = (state: State): State => {
  const index = selectedIndex(state)
  if (index < 0) return state
  const remaining = state.documents.filter((_, position) => position !== index)
  const next = remaining[Math.min(index, remaining.length - 1)]
  return { ...state, documents: remaining, selected: next === undefined ? null : next.id }
}

const moveBy =
  (by: number) =>
  (state: State): State => {
    const from = selectedIndex(state)
    const to = from + by
    const current = state.documents[from]
    if (current === undefined) return state
    if (to < 0 || to >= state.documents.length) return state
    const rest = state.documents.filter((_, position) => position !== from)
    return { ...state, documents: [...rest.slice(0, to), current, ...rest.slice(to)] }
  }

const toggleCounts = (state: State): State => ({ ...state, showCounts: !state.showCounts })

const sortByTitle = (state: State): State => ({
  ...state,
  documents: [...state.documents].sort((a, b) =>
    a.title.toLowerCase().localeCompare(b.title.toLowerCase()),
  ),
})

const identity = (state: State): State => state

const effects: Record<string, (state: State) => State> = {
  "New document": newDocument,
  Duplicate: duplicate,
  Delete: remove,
  "Move up": moveBy(-1),
  "Move down": moveBy(1),
  "Word counts": toggleCounts,
  "Sort by title": sortByTitle,
}

export const applyItem = (state: State, label: string): State =>
  (effects[label] ?? identity)(state)

export const closeWith = (state: State, restore: MenuName | null): State => ({
  ...state,
  menu: null,
  highlighted: 0,
  restore,
})

export const activate = (state: State, label: string): State =>
  closeWith(applyItem(state, label), state.menu)

export const activationRefusal = (state: State, label: string): string | null => {
  if (state.menu === null) return "No menu is open"
  if (disabledLabels(state).includes(label)) return `${label} is disabled`
  return null
}

export const noMenuRefusal = (state: State): string | null =>
  state.menu === null ? "No menu is open" : null

export const moveHighlight = (state: State, by: number): State => {
  const count = labelsOf(state.menu).length
  if (count === 0) return state
  return { ...state, highlighted: (((state.highlighted + by) % count) + count) % count }
}
