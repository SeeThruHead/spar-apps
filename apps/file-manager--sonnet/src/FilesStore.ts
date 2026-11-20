import { Schema } from "effect"
import { Store } from "spar"
import {
  FileItem,
  Folder,
  State,
  descendantIds,
  initialState,
  moveFile,
} from "./domain.ts"

export class FilesStore extends Store.Tag<FilesStore>()("files/FilesStore", {
  state: State,
  initialState,
  actions: {
    folderCreated: Store.action(
      Schema.Struct({ parentId: Schema.Int, name: Schema.String }),
      (state: State, { parentId, name }): State => ({
        ...state,
        folders: [...state.folders, { id: state.nextId, parentId, name }],
        nextId: state.nextId + 1,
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
      (state: State, { id }): State => ({
        ...state,
        folders: state.folders.filter((folder) => !descendantIds(state.folders, id).includes(folder.id)),
        files: state.files.filter((file) => !descendantIds(state.folders, id).includes(file.folderId)),
      }),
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
      (state: State, { id, by }): State => ({
        ...state,
        files: moveFile(state.files, id, by),
      }),
    ),
  },
  selectors: {
    folders: Store.selector(Schema.Array(Folder), (state: State) => state.folders),
    files: Store.selector(Schema.Array(FileItem), (state: State) => state.files),
  },
}) {}
