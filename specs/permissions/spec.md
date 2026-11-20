# Permissions matrix

An admin screen that shows which role may do what, lets the user change it as a draft, and saves
only the changed cells to a server. There is no real backend: the server is one call, described
below, that answers after a delay. Nothing is kept after the page reloads.

## Starting data

Three roles, in this column order: `Viewer`, `Editor`, `Admin`.

Ten permissions, in this row order, with their saved values at page load (`yes` = granted):

| Permission | Viewer | Editor | Admin |
| --- | --- | --- | --- |
| View dashboard | yes | yes | yes |
| View reports | yes | yes | yes |
| Export reports | no | yes | yes |
| Create posts | no | yes | yes |
| Edit posts | no | yes | yes |
| Delete posts | no | no | yes |
| Publish posts | no | yes | yes |
| Manage comments | no | yes | yes |
| Manage users | no | no | yes |
| Change settings | no | no | yes |

Admin always has every permission.

## The page

- A heading (level 1) "Permissions".
- A table with the accessible name "Permissions". Its header row has the column headers
  "Permission", "Viewer", "Editor" and "Admin". Then one row per permission, in the order above.
  The first cell of each row is the permission's name; each of the other three cells holds one
  checkbox.
- Each checkbox has the accessible name "PERMISSION for ROLE", for example
  "Delete posts for Editor" or "View dashboard for Viewer". It is checked when that role has that
  permission in the draft.
- Every Admin checkbox is checked and disabled. It can never be unchecked.
- A status element (`role="status"`) with the accessible name "Changes". Its text is
  `No unsaved changes`, `1 unsaved change`, or `N unsaved changes` (for example
  `3 unsaved changes`).
- A button "Save" and a button "Discard".
- A status element (`role="status"`) with the accessible name "Save result". Its text is empty at
  page load.
- After the first successful save, a list with the accessible name "Last save" (described under
  Saving). Before the first save there is no such list.

## The draft

- Clicking a Viewer or Editor checkbox toggles it in the draft. Nothing is sent to the server.
- A cell is changed when its draft value differs from its last saved value. Toggling a cell twice
  makes it unchanged again.
- "Changes" shows how many cells are changed.
- "Save" and "Discard" are disabled when no cell is changed, and enabled otherwise.
- Toggling any checkbox empties the "Save result" text.

## Saving

The server offers one call:

- `saveChanges(changes)`, where `changes` is a list of `{ role, permission, granted }`, one entry
  per changed cell and no others, ordered by row from top to bottom and, within a row, Viewer
  before Editor. `granted` is the draft value (true when checked). It answers after **400 ms** with
  `{ saved: N }`, where N is the number of entries it received. It always succeeds.

Clicking "Save":

- Calls `saveChanges` with the changed cells.
- While waiting for the answer: "Save result" reads `Saving...` (the word followed by three
  periods), "Save" and "Discard" are disabled, and every Viewer and Editor checkbox is disabled.
- When the answer arrives: the draft values become the saved values, so "Changes" reads
  `No unsaved changes` and both buttons are disabled again; checkboxes keep their values and are
  enabled again; "Save result" reads `Saved 1 change` or `Saved N changes` using N from the answer
  (for example `Saved 3 changes`).
- The "Last save" list then holds one list item per entry that was sent, in the same order, with
  the text `Granted PERMISSION to ROLE` when `granted` is true and `Revoked PERMISSION from ROLE`
  when it is false (for example `Granted Delete posts to Editor`,
  `Revoked View dashboard from Viewer`). Each later save replaces its items. Toggling checkboxes
  does not change it.

## Discarding

- Clicking "Discard" puts every checkbox back to its last saved value, so "Changes" reads
  `No unsaved changes`. It does not call the server and does not change the "Last save" list.
