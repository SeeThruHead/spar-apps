import { Schema } from "effect"

export const HOME = 0

export const Folder = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  parentId: Schema.NullOr(Schema.Int),
})

export type Folder = typeof Folder.Type

export const FileItem = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  size: Schema.String,
  folderId: Schema.Int,
})

export type FileItem = typeof FileItem.Type

export const Tree = Schema.Struct({
  folders: Schema.Array(Folder),
  files: Schema.Array(FileItem),
  nextFolderId: Schema.Int,
})

export type Tree = typeof Tree.Type

export const startingTree: Tree = {
  folders: [
    { id: HOME, name: "Home", parentId: null },
    { id: 1, name: "Documents", parentId: HOME },
    { id: 2, name: "Photos", parentId: HOME },
    { id: 3, name: "Work", parentId: 1 },
  ],
  files: [
    { id: 1, name: "readme.txt", size: "3 KB", folderId: HOME },
    { id: 2, name: "letter.docx", size: "22 KB", folderId: 1 },
    { id: 3, name: "notes.txt", size: "1 KB", folderId: 1 },
    { id: 4, name: "todo.md", size: "2 KB", folderId: 1 },
    { id: 5, name: "plan.txt", size: "4 KB", folderId: 3 },
    { id: 6, name: "budget.xlsx", size: "18 KB", folderId: 3 },
    { id: 7, name: "beach.jpg", size: "2048 KB", folderId: 2 },
    { id: 8, name: "cat.png", size: "512 KB", folderId: 2 },
  ],
  nextFolderId: 4,
}

export const Row = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  size: Schema.String,
  position: Schema.Int,
  count: Schema.Int,
})

export type Row = typeof Row.Type

export const Page = Schema.Struct({
  found: Schema.Boolean,
  path: Schema.String,
  folderId: Schema.Int,
  parentId: Schema.Int,
  name: Schema.String,
  isHome: Schema.Boolean,
  segments: Schema.Array(Schema.String),
  files: Schema.Array(Row),
})

export type Page = typeof Page.Type

export const DialogMode = Schema.Literals([
  "none",
  "newFolder",
  "renameFolder",
  "deleteFolder",
  "renameFile",
  "deleteFile",
])

export type DialogMode = typeof DialogMode.Type

export const DialogState = Schema.Struct({
  mode: DialogMode,
  fileId: Schema.Int,
})

export type DialogState = typeof DialogState.Type

export const NameTarget = Schema.Struct({
  mode: Schema.Literals(["none", "newFolder", "renameFolder", "renameFile"]),
  parentId: Schema.Int,
  itemId: Schema.Int,
  initial: Schema.String,
  parentSegments: Schema.Array(Schema.String),
})

export type NameTarget = typeof NameTarget.Type

export const childFoldersOf = (tree: Tree, parentId: number): ReadonlyArray<Folder> =>
  tree.folders.filter((folder) => folder.parentId === parentId)

export const filesIn = (tree: Tree, folderId: number): ReadonlyArray<FileItem> =>
  tree.files.filter((file) => file.folderId === folderId)

export const folderById = (tree: Tree, id: number): Folder | undefined =>
  tree.folders.find((folder) => folder.id === id)

export const nameOf = (tree: Tree, id: number): string => folderById(tree, id)?.name ?? ""

export const pathOf = (tree: Tree, id: number): ReadonlyArray<string> => {
  const folder = folderById(tree, id)
  if (folder === undefined || folder.parentId === null) return []
  return [...pathOf(tree, folder.parentId), folder.name]
}

export const descendantsOf = (folders: ReadonlyArray<Folder>, id: number): ReadonlyArray<number> => [
  id,
  ...folders
    .filter((folder) => folder.parentId === id)
    .flatMap((folder) => descendantsOf(folders, folder.id)),
]

export const addressOf = (segments: ReadonlyArray<string>): string =>
  segments.length === 0
    ? "/f/"
    : `/f/${segments.map((segment) => encodeURIComponent(segment)).join("/")}`

export const pathnameOf = (href: string): string => new URL(href, "http://localhost").pathname

export const decodeSafe = (text: string): string => {
  try {
    return decodeURIComponent(text)
  } catch {
    return text
  }
}

export const namesOf = (pathname: string): ReadonlyArray<string> | null => {
  const [head, ...rest] = pathname.split("/").filter((part) => part !== "")
  return head === "f" ? rest.map((part) => decodeSafe(part)) : null
}

const folderAt = (
  tree: Tree,
  names: ReadonlyArray<string>,
  parentId: number,
): Folder | undefined => {
  const [first, ...rest] = names
  if (first === undefined) return folderById(tree, parentId)
  const child = tree.folders.find(
    (folder) => folder.parentId === parentId && folder.name === first,
  )
  return child === undefined ? undefined : folderAt(tree, rest, child.id)
}

export const pageOf = (pathname: string, tree: Tree): Page => {
  const names = namesOf(pathname)
  const folder = names === null ? undefined : folderAt(tree, names, HOME)
  const path = decodeSafe(pathname)
  if (folder === undefined) {
    return {
      found: false,
      path,
      folderId: -1,
      parentId: -1,
      name: "",
      isHome: false,
      segments: [],
      files: [],
    }
  }
  return {
    found: true,
    path,
    folderId: folder.id,
    parentId: folder.parentId ?? -1,
    name: folder.id === HOME ? "Home" : folder.name,
    isHome: folder.id === HOME,
    segments: pathOf(tree, folder.id),
    files: filesIn(tree, folder.id).map((file, index, all) => ({
      id: file.id,
      name: file.name,
      size: file.size,
      position: index,
      count: all.length,
    })),
  }
}

export const currentFor = (pathname: string, tree: Tree, id: number): "page" | undefined => {
  const shown = pageOf(pathname, tree)
  return shown.found && shown.folderId === id ? "page" : undefined
}

export const countText = (count: number): string => (count === 1 ? "1 file" : `${count} files`)

export const fileNameOf = (page: Page, fileId: number): string =>
  page.files.find((file) => file.id === fileId)?.name ?? ""

export const targetFor = (dialog: DialogState, page: Page): NameTarget => {
  if (dialog.mode === "newFolder") {
    return {
      mode: "newFolder",
      parentId: page.folderId,
      itemId: 0,
      initial: "",
      parentSegments: page.segments,
    }
  }
  if (dialog.mode === "renameFolder") {
    return {
      mode: "renameFolder",
      parentId: page.parentId,
      itemId: page.folderId,
      initial: page.name,
      parentSegments: page.segments.slice(0, -1),
    }
  }
  if (dialog.mode === "renameFile") {
    return {
      mode: "renameFile",
      parentId: page.folderId,
      itemId: dialog.fileId,
      initial: fileNameOf(page, dialog.fileId),
      parentSegments: page.segments,
    }
  }
  return { mode: "none", parentId: 0, itemId: 0, initial: "", parentSegments: [] }
}

export const nameProblem = (tree: Tree, target: NameTarget, name: string): string | null => {
  const trimmed = name.trim()
  if (trimmed === "") return "Name is required"
  if (trimmed.includes("/")) return "Name cannot contain /"
  const folderNames = tree.folders
    .filter(
      (folder) =>
        folder.parentId === target.parentId &&
        !(target.mode === "renameFolder" && folder.id === target.itemId),
    )
    .map((folder) => folder.name)
  const fileNames = tree.files
    .filter(
      (file) =>
        file.folderId === target.parentId &&
        !(target.mode === "renameFile" && file.id === target.itemId),
    )
    .map((file) => file.name)
  return [...folderNames, ...fileNames].includes(trimmed) ? "That name is already taken" : null
}
