import { Schema } from "effect"

export const FileNode = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  size: Schema.String,
})

export type FileNode = typeof FileNode.Type

export type Folder = {
  readonly name: string
  readonly folders: ReadonlyArray<Folder>
  readonly files: ReadonlyArray<FileNode>
}

export const FolderNode: Schema.Codec<Folder> = Schema.Struct({
  name: Schema.String,
  folders: Schema.Array(Schema.suspend((): Schema.Codec<Folder> => FolderNode)),
  files: Schema.Array(FileNode),
})

export const LastMoved = Schema.Struct({
  id: Schema.String,
  by: Schema.Literals(["up", "down"]),
  seq: Schema.Int,
})

export type LastMoved = typeof LastMoved.Type

export const RowModel = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  size: Schema.String,
  first: Schema.Boolean,
  last: Schema.Boolean,
})

export type RowModel = typeof RowModel.Type

export const Item = Schema.Struct({
  key: Schema.String,
  name: Schema.String,
})

export type Item = typeof Item.Type

export const Page = Schema.Struct({
  found: Schema.Boolean,
  shown: Schema.String,
  title: Schema.String,
  open: Schema.String,
  notHome: Schema.Boolean,
  count: Schema.String,
  hasFiles: Schema.Boolean,
  noFiles: Schema.Boolean,
  rows: Schema.Array(RowModel),
  items: Schema.Array(Item),
  parentItems: Schema.Array(Item),
})

export const State = Schema.Struct({
  home: FolderNode,
  opened: Schema.Array(Schema.String),
  lastMoved: Schema.NullOr(LastMoved),
})

export type State = typeof State.Type

const file = (id: string, name: string, size: string): FileNode => ({ id, name, size })

const folder = (
  name: string,
  folders: ReadonlyArray<Folder>,
  files: ReadonlyArray<FileNode>,
): Folder => ({ name, folders, files })

export const initialState: State = {
  home: folder(
    "Home",
    [
      folder(
        "Documents",
        [
          folder(
            "Work",
            [],
            [file("f4", "plan.txt", "4 KB"), file("f5", "budget.xlsx", "18 KB")],
          ),
        ],
        [file("f1", "letter.docx", "22 KB"), file("f2", "notes.txt", "1 KB"), file("f3", "todo.md", "2 KB")],
      ),
      folder("Photos", [], [file("f6", "beach.jpg", "2048 KB"), file("f7", "cat.png", "512 KB")]),
    ],
    [file("f8", "readme.txt", "3 KB")],
  ),
  opened: [],
  lastMoved: null,
}

export const addressOf = (path: ReadonlyArray<string>): string =>
  `/f/${path.map((name) => encodeURIComponent(name)).join("/")}`

const decodePart = (part: string): string => {
  try {
    return decodeURIComponent(part)
  } catch {
    return part
  }
}

export const segmentsOf = (pathname: string): ReadonlyArray<string> => {
  const rest = pathname === "/f" || pathname.startsWith("/f/") ? pathname.slice(2) : pathname
  return rest
    .split("/")
    .filter((part) => part !== "")
    .map(decodePart)
}

export const folderAt = (home: Folder, path: ReadonlyArray<string>): Folder | undefined =>
  path.reduce<Folder | undefined>(
    (found, name) => found?.folders.find((child) => child.name === name),
    home,
  )

export const changeAt = (
  current: Folder,
  path: ReadonlyArray<string>,
  change: (found: Folder) => Folder,
): Folder => {
  const [first, ...rest] = path
  return first === undefined
    ? change(current)
    : {
        ...current,
        folders: current.folders.map((child) =>
          child.name === first ? changeAt(child, rest, change) : child,
        ),
      }
}

export const moveIn = (
  files: ReadonlyArray<FileNode>,
  id: string,
  by: "up" | "down",
): ReadonlyArray<FileNode> => {
  const index = files.findIndex((found) => found.id === id)
  const target = by === "up" ? index - 1 : index + 1
  const moving = files[index]
  const other = files[target]
  return moving === undefined || other === undefined
    ? files
    : files.map((found, position) =>
        position === index ? other : position === target ? moving : found,
      )
}

export const nameProblem =
  (taken: ReadonlyArray<string>) =>
  (typed: string): string | true => {
    const name = typed.trim()
    if (name === "") return "Name is required"
    if (name.includes("/")) return "Name cannot contain /"
    if (taken.includes(name)) return "That name is already taken"
    return true
  }

export const folderKey = (name: string): string => `folder ${name}`

export const itemsIn = (current: Folder | undefined): ReadonlyArray<Item> => [
  ...(current?.folders ?? []).map((child) => ({ key: folderKey(child.name), name: child.name })),
  ...(current?.files ?? []).map((found) => ({ key: found.id, name: found.name })),
]

export const pageOf = (home: Folder, opened: ReadonlyArray<string>): typeof Page.Type => {
  const current = folderAt(home, opened)
  const files = current?.files ?? []
  const own = folderKey(opened.at(-1) ?? "")
  return {
    found: current !== undefined,
    shown: `/f/${opened.join("/")}`,
    title: opened.at(-1) ?? "Home",
    open: current === undefined ? "" : addressOf(opened),
    notHome: opened.length > 0,
    count: files.length === 1 ? "1 file" : `${files.length} files`,
    hasFiles: files.length > 0,
    noFiles: current !== undefined && files.length === 0,
    rows: files.map((found, index) => ({
      id: found.id,
      name: found.name,
      size: found.size,
      first: index === 0,
      last: index === files.length - 1,
    })),
    items: itemsIn(current),
    parentItems: itemsIn(folderAt(home, opened.slice(0, -1))).filter((item) => item.key !== own),
  }
}
