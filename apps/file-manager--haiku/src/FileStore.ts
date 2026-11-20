import { Schema } from "effect"
import { Store } from "spar"
import { HOME, Tree, descendantsOf, startingTree } from "./model.ts"

export class FileStore extends Store.Tag<FileStore>()("files/FileStore", {
  state: Tree,
  initialState: startingTree,
  actions: {
    folderCreated: Store.action(
      Schema.Struct({ parentId: Schema.Int, name: Schema.String }),
      (state: Tree, { parentId, name }): Tree => ({
        ...state,
        folders: [...state.folders, { id: state.nextFolderId, name, parentId }],
        nextFolderId: state.nextFolderId + 1,
      }),
    ),
    folderRenamed: Store.action(
      Schema.Struct({ id: Schema.Int, name: Schema.String }),
      (state: Tree, { id, name }): Tree => ({
        ...state,
        folders: state.folders.map((folder) => (folder.id === id ? { ...folder, name } : folder)),
      }),
    ),
    folderDeleted: Store.action(
      Schema.Struct({ id: Schema.Int }),
      (state: Tree, { id }): Tree => {
        if (id === HOME) return state
        const gone = descendantsOf(state.folders, id)
        return {
          ...state,
          folders: state.folders.filter((folder) => !gone.includes(folder.id)),
          files: state.files.filter((file) => !gone.includes(file.folderId)),
        }
      },
    ),
    fileRenamed: Store.action(
      Schema.Struct({ id: Schema.Int, name: Schema.String }),
      (state: Tree, { id, name }): Tree => ({
        ...state,
        files: state.files.map((file) => (file.id === id ? { ...file, name } : file)),
      }),
    ),
    fileDeleted: Store.action(
      Schema.Struct({ id: Schema.Int }),
      (state: Tree, { id }): Tree => ({
        ...state,
        files: state.files.filter((file) => file.id !== id),
      }),
    ),
    fileMoved: Store.action(
      Schema.Struct({ id: Schema.Int, direction: Schema.Literals(["up", "down"]) }),
      (state: Tree, { id, direction }): Tree => {
        const file = state.files.find((item) => item.id === id)
        if (file === undefined) return state
        const siblings = state.files.filter((item) => item.folderId === file.folderId)
        const index = siblings.findIndex((item) => item.id === id)
        const other = siblings[direction === "up" ? index - 1 : index + 1]
        if (other === undefined) return state
        return {
          ...state,
          files: state.files.map((item) =>
            item.id === file.id ? other : item.id === other.id ? file : item,
          ),
        }
      },
    ),
  },
  selectors: {
    tree: Store.selector(Tree, (state: Tree) => state),
  },
}) {}
