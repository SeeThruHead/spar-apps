import { Schema } from "effect"

export const Folder = Schema.Struct({
  id: Schema.Int,
  parentId: Schema.NullOr(Schema.Int),
  name: Schema.String,
})

export type Folder = typeof Folder.Type

export const FileItem = Schema.Struct({
  id: Schema.Int,
  folderId: Schema.Int,
  name: Schema.String,
  size: Schema.String,
})

export type FileItem = typeof FileItem.Type

export const Row = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  size: Schema.String,
  first: Schema.Boolean,
  last: Schema.Boolean,
})

export type Row = typeof Row.Type

export const State = Schema.Struct({
  folders: Schema.Array(Folder),
  files: Schema.Array(FileItem),
  nextId: Schema.Int,
})

export type State = typeof State.Type

export const Kind = Schema.Literals(["newFolder", "renameFolder", "renameFile"])

export type Kind = typeof Kind.Type

export const initialState: State = {
  folders: [
    { id: 0, parentId: null, name: "Home" },
    { id: 1, parentId: 0, name: "Documents" },
    { id: 2, parentId: 0, name: "Photos" },
    { id: 3, parentId: 1, name: "Work" },
  ],
  files: [
    { id: 1, folderId: 3, name: "plan.txt", size: "4 KB" },
    { id: 2, folderId: 3, name: "budget.xlsx", size: "18 KB" },
    { id: 3, folderId: 1, name: "letter.docx", size: "22 KB" },
    { id: 4, folderId: 1, name: "notes.txt", size: "1 KB" },
    { id: 5, folderId: 1, name: "todo.md", size: "2 KB" },
    { id: 6, folderId: 2, name: "beach.jpg", size: "2048 KB" },
    { id: 7, folderId: 2, name: "cat.png", size: "512 KB" },
    { id: 8, folderId: 0, name: "readme.txt", size: "3 KB" },
  ],
  nextId: 100,
}

export const descendantIds = (folders: ReadonlyArray<Folder>, id: number): ReadonlyArray<number> => [
  id,
  ...folders.filter((folder) => folder.parentId === id).flatMap((folder) => descendantIds(folders, folder.id)),
]

const swapped = (file: FileItem, first: FileItem, second: FileItem): FileItem => {
  if (file.id === first.id) return second
  if (file.id === second.id) return first
  return file
}

export const moveFile = (
  files: ReadonlyArray<FileItem>,
  id: number,
  by: number,
): ReadonlyArray<FileItem> => {
  const file = files.find((found) => found.id === id)
  if (file === undefined) return files
  const siblings = files.filter((found) => found.folderId === file.folderId)
  const other = siblings[siblings.findIndex((found) => found.id === id) + by]
  if (other === undefined) return files
  return files.map((found) => swapped(found, file, other))
}

export const resolve = (
  folders: ReadonlyArray<Folder>,
  segments: ReadonlyArray<string>,
): Folder | undefined =>
  segments.reduce<Folder | undefined>(
    (current, segment) =>
      current === undefined
        ? undefined
        : folders.find((folder) => folder.parentId === current.id && folder.name === segment),
    folders.find((folder) => folder.parentId === null),
  )

export const segmentsOf = (folders: ReadonlyArray<Folder>, id: number): ReadonlyArray<string> => {
  const folder = folders.find((found) => found.id === id)
  if (folder === undefined || folder.parentId === null) return []
  return [...segmentsOf(folders, folder.parentId), folder.name]
}

export const hrefOf = (segments: ReadonlyArray<string>): string =>
  `/f/${segments.map((segment) => encodeURIComponent(segment)).join("/")}`

export const childIds = (folders: ReadonlyArray<Folder>, id: number): ReadonlyArray<number> =>
  folders.filter((folder) => folder.parentId === id).map((folder) => folder.id)

export const rowsOf = (files: ReadonlyArray<FileItem>, folderId: number): ReadonlyArray<Row> =>
  files
    .filter((file) => file.folderId === folderId)
    .map((file, index, all) => ({
      id: file.id,
      name: file.name,
      size: file.size,
      first: index === 0,
      last: index === all.length - 1,
    }))

export const countText = (count: number): string => (count === 1 ? "1 file" : `${count} files`)

export const positionOf = (
  files: ReadonlyArray<FileItem>,
  id: number,
): { readonly index: number; readonly count: number } => {
  const file = files.find((found) => found.id === id)
  const siblings = files.filter((found) => found.folderId === file?.folderId)

  return { index: siblings.findIndex((found) => found.id === id), count: siblings.length }
}

const scopeOf = (
  kind: Kind,
  targetId: number,
  folders: ReadonlyArray<Folder>,
  files: ReadonlyArray<FileItem>,
): number => {
  if (kind === "newFolder") return targetId
  if (kind === "renameFolder") return folders.find((found) => found.id === targetId)?.parentId ?? 0
  return files.find((found) => found.id === targetId)?.folderId ?? 0
}

export const takenNames = (
  kind: Kind,
  targetId: number,
  folders: ReadonlyArray<Folder>,
  files: ReadonlyArray<FileItem>,
): ReadonlyArray<string> => {
  const scope = scopeOf(kind, targetId, folders, files)
  const folderNames = folders
    .filter((found) => found.parentId === scope)
    .filter((found) => kind !== "renameFolder" || found.id !== targetId)
    .map((found) => found.name)
  const fileNames = files
    .filter((found) => found.folderId === scope)
    .filter((found) => kind !== "renameFile" || found.id !== targetId)
    .map((found) => found.name)

  return [...folderNames, ...fileNames]
}

export const initialName = (
  kind: Kind,
  targetId: number,
  folders: ReadonlyArray<Folder>,
  files: ReadonlyArray<FileItem>,
): string => {
  if (kind === "renameFolder") return folders.find((found) => found.id === targetId)?.name ?? ""
  if (kind === "renameFile") return files.find((found) => found.id === targetId)?.name ?? ""
  return ""
}

export const nameProblem = (name: string, taken: ReadonlyArray<string>): string => {
  if (name === "") return "Name is required"
  if (name.includes("/")) return "Name cannot contain /"
  if (taken.includes(name)) return "That name is already taken"
  return ""
}
