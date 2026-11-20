import { Schema } from "effect"
import { Store } from "spar"

export const Folder = Schema.Struct({
  id: Schema.Int,
  parent: Schema.Int,
  name: Schema.String,
})

export type Folder = typeof Folder.Type

export const FileItem = Schema.Struct({
  id: Schema.Int,
  folder: Schema.Int,
  name: Schema.String,
  size: Schema.String,
})

export type FileItem = typeof FileItem.Type

export const State = Schema.Struct({
  folders: Schema.Array(Folder),
  files: Schema.Array(FileItem),
  next: Schema.Int,
})

export type State = typeof State.Type

const initialState: State = {
  folders: [
    { id: 0, parent: -1, name: "Home" },
    { id: 1, parent: 0, name: "Documents" },
    { id: 3, parent: 0, name: "Photos" },
    { id: 2, parent: 1, name: "Work" },
  ],
  files: [
    { id: 1, folder: 2, name: "plan.txt", size: "4 KB" },
    { id: 2, folder: 2, name: "budget.xlsx", size: "18 KB" },
    { id: 3, folder: 1, name: "letter.docx", size: "22 KB" },
    { id: 4, folder: 1, name: "notes.txt", size: "1 KB" },
    { id: 5, folder: 1, name: "todo.md", size: "2 KB" },
    { id: 6, folder: 3, name: "beach.jpg", size: "2048 KB" },
    { id: 7, folder: 3, name: "cat.png", size: "512 KB" },
    { id: 8, folder: 0, name: "readme.txt", size: "3 KB" },
  ],
  next: 100,
}

const subtree = (folders: ReadonlyArray<Folder>, id: number): ReadonlyArray<number> => [
  id,
  ...folders.filter((folder) => folder.parent === id).flatMap((folder) => subtree(folders, folder.id)),
]

export const resolve = (
  folders: ReadonlyArray<Folder>,
  segments: ReadonlyArray<string>,
): number | null =>
  segments.reduce<number | null>(
    (at, name) =>
      at === null
        ? null
        : (folders.find((folder) => folder.parent === at && folder.name === name)?.id ?? null),
    0,
  )

export const takenIn = (state: State, folder: number, own: string): ReadonlyArray<string> =>
  [
    ...state.folders.filter((found) => found.parent === folder).map((found) => found.name),
    ...state.files.filter((found) => found.folder === folder).map((found) => found.name),
  ].filter((name) => name !== own)

const moved = (state: State, id: number, by: number): State => {
  const target = state.files.find((file) => file.id === id)

  if (target === undefined) return state

  const siblings = state.files.filter((file) => file.folder === target.folder)
  const index = siblings.findIndex((file) => file.id === id)
  const other = siblings[index + by]

  if (other === undefined) return state

  return {
    ...state,
    files: state.files.map((file) => {
      if (file.id === id) return other
      return file.id === other.id ? target : file
    }),
  }
}

export class FsStore extends Store.Tag<FsStore>()("files/FsStore", {
  state: State,
  initialState,
  actions: {
    folderCreated: Store.action(
      Schema.Struct({ parent: Schema.Int, name: Schema.String }),
      (state: State, { parent, name }): State => ({
        ...state,
        folders: [...state.folders, { id: state.next, parent, name }],
        next: state.next + 1,
      }),
    ),
    folderRenamed: Store.action(
      Schema.Struct({ id: Schema.Int, name: Schema.String }),
      (state: State, { id, name }): State => ({
        ...state,
        folders: state.folders.map((folder) => (folder.id === id ? { ...folder, name } : folder)),
      }),
    ),
    folderDeleted: Store.action(
      Schema.Struct({ id: Schema.Int }),
      (state: State, { id }): State => {
        const gone = subtree(state.folders, id)

        if (id === 0) return state

        return {
          ...state,
          folders: state.folders.filter((folder) => !gone.includes(folder.id)),
          files: state.files.filter((file) => !gone.includes(file.folder)),
        }
      },
    ),
    fileRenamed: Store.action(
      Schema.Struct({ id: Schema.Int, name: Schema.String }),
      (state: State, { id, name }): State => ({
        ...state,
        files: state.files.map((file) => (file.id === id ? { ...file, name } : file)),
      }),
    ),
    fileDeleted: Store.action(
      Schema.Struct({ id: Schema.Int }),
      (state: State, { id }): State => ({
        ...state,
        files: state.files.filter((file) => file.id !== id),
      }),
    ),
    fileMoved: Store.action(
      Schema.Struct({ id: Schema.Int, by: Schema.Int }),
      (state: State, { id, by }): State => moved(state, id, by),
    ),
  },
  selectors: {
    fs: Store.selector(State, (state: State) => state),
    folders: Store.selector(Schema.Array(Folder), (state: State) => state.folders),
    files: Store.selector(Schema.Array(FileItem), (state: State) => state.files),
  },
}) {}
