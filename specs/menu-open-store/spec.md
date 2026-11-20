# Documents toolbar

A single screen with a toolbar of three menus (File, Edit, View) above a list of documents. There
is no server.

## The store

The app keeps one store for the whole screen. It holds:

- the list of documents, in order (each has a title and a word count);
- which document is selected (or none);
- whether word counts are shown;
- which menu is open (File, Edit, View or none);
- which item in the open menu is highlighted.

Every part of the screen reads from and writes to this store. The store is kept on the device in
`localStorage` under the key `toolbar-docs` and loaded when the page starts, so after a reload the
documents, their order, the selection and the word-count setting are as the user left them. When
the key is missing the store starts from the starting data below.

## Starting data

Three documents, in this order:

| Title | Words |
| --- | --- |
| Meeting notes | 120 |
| Budget 2026 | 45 |
| Trip plan | 300 |

"Meeting notes" is selected. Word counts are not shown. No menu is open.

## The page

- A heading (level 1) "Documents".
- A toolbar (`role="toolbar"`) with the accessible name "Main", holding three buttons, in this
  order: "File", "Edit", "View". Each has `aria-haspopup="menu"` and `aria-expanded`, which is
  `"true"` while its menu is open and `"false"` otherwise.
- A listbox with the accessible name "Documents". One option per document, in list order. Each
  option's accessible name is exactly the document title (for example "Budget 2026"), also when
  word counts are shown. The selected document's option has `aria-selected="true"`, all others
  `aria-selected="false"`. Clicking an option selects that document.
- When word counts are shown, each option also displays the text "N words" (for example
  "120 words"; "1 word" for exactly one).
- When the list is empty, the text "No documents" is shown below the listbox.
- A status element (`role="status"`) with the accessible name "Document count" whose text is
  "N documents" (for example "3 documents"; "1 document" for exactly one; "0 documents").

## Menus

Each toolbar button opens a menu (`role="menu"`) whose accessible name is the button's name. Only
one menu is open at a time; when no menu is open, no menu and no menu item is on the page.

| Menu | Items, in order |
| --- | --- |
| File | "New document", "Duplicate", "Delete" |
| Edit | "Move up", "Move down" |
| View | "Word counts", "Sort by title" |

All items have `role="menuitem"` except "Word counts", which has `role="menuitemcheckbox"` with
`aria-checked` `"true"` when word counts are shown and `"false"` otherwise.

### Opening and closing

- Clicking a closed menu's button opens its menu; the first item becomes highlighted. Clicking the
  button of the open menu closes it. Clicking another toolbar button closes the open menu and opens
  that one.
- Escape closes the open menu and puts focus back on its toolbar button.
- Clicking anywhere outside the toolbar and the menu closes the open menu.
- Activating an enabled item does what it says, closes the menu and puts focus back on its toolbar
  button.

### Highlighting

- Exactly one item of the open menu is highlighted, and the highlighted item has keyboard focus.
- Moving the mouse over an item highlights it.
- ArrowDown highlights the next item, wrapping from the last to the first. ArrowUp highlights the
  previous item, wrapping from the first to the last. Disabled items can be highlighted.
- Enter or Space activates the highlighted item.

### Disabled items

A disabled item has `aria-disabled="true"`; enabled items do not. Activating a disabled item does
nothing and the menu stays open.

- "Duplicate" and "Delete" are disabled when no document is selected.
- "Move up" is disabled when no document is selected or the selected one is first.
- "Move down" is disabled when no document is selected or the selected one is last.
- "New document", "Word counts" and "Sort by title" are always enabled.

## What the items do

- **New document**: adds a document titled "Untitled N" with 0 words at the end of the list and
  selects it. N is the smallest whole number from 1 up for which no document already has that
  title.
- **Duplicate**: inserts a document titled "TITLE copy" (TITLE being the selected document's
  title) with the same word count directly after the selected document, and selects the copy.
- **Delete**: removes the selected document at once (no confirmation). The document that now sits
  in its place becomes selected; if the removed one was last, the new last one is selected; if the
  list is now empty, nothing is selected.
- **Move up** / **Move down**: swaps the selected document with the one before / after it. It
  stays selected.
- **Word counts**: toggles whether word counts are shown.
- **Sort by title**: reorders the list by title, A to Z, ignoring case. The selection stays on the
  same document.
