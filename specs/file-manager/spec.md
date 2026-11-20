# File manager

A two-pane file manager: a folder tree on the left, and the files of the open folder on the right.
Everything is kept in the page's memory; there is no server. The data survives moving around inside
the app (clicking links, the browser's back and forward buttons) but a full page reload starts again
from the starting data.

## Starting data

Folders and files, in this order (folders are marked with a trailing `/`, sizes are shown exactly as
written):

```
Home
├── Documents/
│   ├── Work/
│   │   ├── plan.txt      4 KB
│   │   └── budget.xlsx   18 KB
│   ├── letter.docx       22 KB
│   ├── notes.txt         1 KB
│   └── todo.md           2 KB
├── Photos/
│   ├── beach.jpg         2048 KB
│   └── cat.png           512 KB
└── readme.txt            3 KB
```

So: Home holds the folders Documents and Photos and the file readme.txt. Documents holds the folder
Work and the files letter.docx, notes.txt and todo.md (in that order). Work holds plan.txt and
budget.xlsx (in that order). Photos holds beach.jpg and cat.png (in that order).

Inside one folder, files keep their order: the starting order, with new positions only from moving
(see "Moving files"). Sub-folders are listed in the order they were created, starting data first, new
folders last.

## Addresses

- The open folder is given by the address `/f/` followed by the folder's path from Home, with each
  folder name as one segment separated by `/`, for example `/f/Documents/Work`. Each segment is
  percent-encoded the way `encodeURIComponent` does it (a folder "Old Stuff" is `/f/Old%20Stuff`).
- `/f/` and `/f` open Home. A trailing `/` after a path is ignored (`/f/Photos/` opens Photos).
  Opening `/` shows Home and replaces the address with `/f/`.
- Loading any of these addresses directly opens that folder.
- An address under `/f/` that names no existing folder shows the "not found" view (see below).

## The page

- A heading (level 1) "Files".
- A navigation landmark (`nav`) with the accessible name "Folders" holding the tree:
  - A link "Home" to `/f/`, then a list of Home's sub-folders.
  - Every folder is a list item holding a link whose accessible name is exactly the folder name,
    pointing to that folder's address. If the folder has sub-folders, the same list item also holds a
    nested list of them, built the same way. The whole tree is always fully expanded.
  - The link of the open folder (including "Home" when Home is open) has `aria-current="page"`; no
    other link in the tree has it.
  - Only folders appear in the tree, never files.
- A main region (`main`) for the open folder holding, in this order:
  - A heading (level 2) whose text is the open folder's name, or "Home" for Home.
  - A button "New folder". When the open folder is not Home, also a button "Rename folder" and a
    button "Delete folder". Home has neither.
  - A status element (`role="status"`) with the accessible name "File count" whose text is the number
    of files directly in the open folder followed by "file" or "files": `1 file`, otherwise
    `N files` (`0 files`, `2 files`, ...). Sub-folders are not counted.
  - When the folder has at least one file: a table with the accessible name "Files". Its header cells
    are "Name", "Size" and "Actions". One row per file, in the folder's file order. Each row shows
    the file name, its size, and four buttons, where NAME is the file name:
    "Move NAME up", "Move NAME down", "Rename NAME" and "Delete NAME"
    (for example "Move notes.txt up").
  - When the folder has no files: no table, and instead the text "This folder has no files."

Clicking a link in the tree opens that folder without reloading the page.

### Not found

When the address names no folder, the main region holds only a heading (level 2)
"Folder not found", the text "There is no folder at PATH." where PATH is the address as typed but
decoded (for example "There is no folder at /f/Nope."), and a link "Go to Home" pointing to `/f/`.
There is no "New folder" button, no file count and no table. The tree is still shown, and no link in
it has `aria-current`.

## Moving files

- "Move NAME up" swaps the file with the one just above it; "Move NAME down" swaps it with the one
  just below it. The table updates at once.
- The first row's "Move NAME up" and the last row's "Move NAME down" are disabled (`disabled`). A
  folder with one file has both of that file's move buttons disabled.
- After a move, keyboard focus stays on the button that was pressed, now in the file's new row, so
  pressing Enter again moves the same file again. If that button became disabled by the move (the
  file reached the top after "up", or the bottom after "down"), focus goes to the other move button
  of the same file instead.
- The order is kept when leaving the folder and coming back.

## Names

The same rules apply when creating a folder, renaming a folder and renaming a file. The typed name
is first trimmed of leading and trailing spaces, then:

- An empty name is refused with "Name is required".
- A name containing `/` is refused with "Name cannot contain /".
- A name equal (exactly, case-sensitive) to another folder's or file's name in the same folder is
  refused with "That name is already taken". The item being renamed does not count against itself:
  saving its unchanged name is allowed and changes nothing.

A refused name shows its message in an alert (`role="alert"`) inside the dialog, changes nothing,
and leaves the dialog open with the typed text still in the field. Only one message shows at a time,
checked in the order above.

## Dialogs

Every dialog below is a modal dialog (`role="dialog"`) with the given accessible name. Focus moves
into the dialog when it opens (into the "Name" field when it has one). Escape or "Cancel" closes it
and changes nothing. When a dialog closes without the opener being removed, focus returns to the
button that opened it.

### New folder

- "New folder" opens a dialog "New folder" holding an empty text field "Name", a button "Create" and
  a button "Cancel". Pressing Enter in the field is the same as "Create".
- "Create" with a valid name adds a folder with that name as the last sub-folder of the open folder,
  closes the dialog, and its link appears in the tree. The open folder does not change.

### Rename folder

- "Rename folder" opens a dialog "Rename folder" holding a text field "Name" filled with the open
  folder's name, a button "Save" and a button "Cancel". Enter in the field is the same as "Save".
- Names are checked against the other items in the folder's parent.
- "Save" with a valid name renames the folder, closes the dialog, and replaces the address with the
  folder's new address (the browser history gets no extra entry). The heading and the tree link show
  the new name. Everything inside the folder is kept.

### Delete folder

- "Delete folder" opens a dialog "Delete folder" with the text "Delete NAME and everything in it?"
  (NAME is the folder's name), a button "Delete" and a button "Cancel".
- "Delete" removes the folder with all its files and sub-folders, closes the dialog, and opens the
  folder's parent (the address becomes the parent's address).

### Rename file

- "Rename NAME" opens a dialog "Rename file" holding a text field "Name" filled with NAME, a button
  "Save" and a button "Cancel". Enter in the field is the same as "Save".
- "Save" with a valid name renames the file, closes the dialog, and the file keeps its position and
  size. Focus returns to the row's rename button, now named with the new name.

### Delete file

- "Delete NAME" opens a dialog "Delete file" with the text "Delete NAME?", a button "Delete" and a
  button "Cancel".
- "Delete" removes the file's row and closes the dialog. Focus then moves to the "New folder"
  button.
