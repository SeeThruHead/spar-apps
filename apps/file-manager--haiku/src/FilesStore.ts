import { Schema } from "effect"
import { Store } from "spar"
import {
  type Folder,
  FolderNode,
  LastMoved,
  Page,
  State,
  changeAt,
  initialState,
  moveIn,
  pageOf,
} from "./files.ts"

const updateOpened = (state: State, change: (found: Folder) => Folder): State => ({
  ...state,
  home: changeAt(state.home, state.opened, change),
})

const renamed = (state: State, name: string): State => {
  const parent = state.opened.slice(0, -1)
  const last = state.opened.at(-1)
  return last === undefined
    ? state
    : {
        ...state,
        home: changeAt(state.home, parent, (found) => ({
          ...found,
          folders: found.folders.map((child) => (child.name === last ? { ...child, name } : child)),
        })),
        opened: [...parent, name],
      }
}

const deleted = (state: State): State => {
  const parent = state.opened.slice(0, -1)
  const last = state.opened.at(-1)
  return last === undefined
    ? state
    : {
        ...state,
        home: changeAt(state.home, parent, (found) => ({
          ...found,
          folders: found.folders.filter((child) => child.name !== last),
        })),
        opened: parent,
      }
}

export class FilesStore extends Store.Tag<FilesStore>()("files/Files", {
  state: State,
  initialState,
  actions: {
    navigated: Store.action(
      Schema.Struct({ path: Schema.Array(Schema.String) }),
      (state: State, { path }): State => ({ ...state, opened: path }),
    ),
    folderCreated: Store.action(
      Schema.Struct({ name: Schema.String }),
      (state: State, { name }): State =>
        updateOpened(state, (found) => ({
          ...found,
          folders: [...found.folders, { name, folders: [], files: [] }],
        })),
    ),
    folderRenamed: Store.action(
      Schema.Struct({ name: Schema.String }),
      (state: State, { name }): State => renamed(state, name),
    ),
    folderDeleted: Store.action(Schema.Void, (state: State): State => deleted(state)),
    fileMoved: Store.action(
      Schema.Struct({ id: Schema.String, by: Schema.Literals(["up", "down"]) }),
      (state: State, { id, by }): State => ({
        ...updateOpened(state, (found) => ({ ...found, files: moveIn(found.files, id, by) })),
        lastMoved: { id, by, seq: (state.lastMoved?.seq ?? 0) + 1 },
      }),
    ),
    fileRenamed: Store.action(
      Schema.Struct({ id: Schema.String, name: Schema.String }),
      (state: State, { id, name }): State =>
        updateOpened(state, (found) => ({
          ...found,
          files: found.files.map((item) => (item.id === id ? { ...item, name } : item)),
        })),
    ),
    fileDeleted: Store.action(
      Schema.Struct({ id: Schema.String }),
      (state: State, { id }): State =>
        updateOpened(state, (found) => ({
          ...found,
          files: found.files.filter((item) => item.id !== id),
        })),
    ),
  },
  selectors: {
    home: Store.selector(FolderNode, (state: State) => state.home),
    opened: Store.selector(Schema.Array(Schema.String), (state: State) => state.opened),
    lastMoved: Store.selector(Schema.NullOr(LastMoved), (state: State) => state.lastMoved),
    page: Store.selector(Page, (state: State) => pageOf(state.home, state.opened)),
  },
}) {}
