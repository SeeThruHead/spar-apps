# Offline notes

A notes list a person can add to, edit and delete while offline. Every change is kept on the
device straight away, survives a reload, and is sent to the server once the server is reachable.
A change is never lost and never applied twice.

There is no real backend. The server is pretend: it lives in the page, its calls answer after the
delays below, and it can be switched off and on with a button on the page.

## Starting data

On the device and on the server, two notes, in this order:

| id | Title | Body |
| --- | --- | --- |
| `n1` | Shopping | Milk, eggs, bread |
| `n2` | Ideas | Write a short story |

Nothing is waiting to send, the server has received 0 calls and the server is switched on.

New notes get the id `n` followed by the next number: the first note added is `n3`, then `n4`,
and so on. Numbers are never reused, even after a delete or a reload.

## Kept on the device

Everything below is kept in the browser's storage on the device and is read back when the page
loads, so a reload (or opening the page again) shows exactly the state it had:

- the notes on the device and the next id number;
- the changes waiting to send, in order, each with its idempotency key;
- the pretend server's state: its notes, the idempotency keys it has already handled, its count of
  calls received, and whether it is switched on or off.

When the storage is empty, the starting data above is used.

## Parts shown on every page

Both pages (below) also show:

- A status element (`role="status"`) with the accessible name "Waiting to send" whose text is the
  number of changes that have not yet reached the server, for example `0`.
- A button "Go offline" while the server is switched on; it switches the server off and its name
  becomes "Go online". "Go online" switches the server back on and its name becomes "Go offline".
- A region (`role="region"`) with the accessible name "Server copy" (for example a section labelled
  by a level-2 heading "Server copy") showing what the server holds:
  - a status element with the accessible name "Notes on server" whose text is the number of notes
    the server holds, for example `2`;
  - a status element with the accessible name "Server calls" whose text is the number of calls the
    server has received, for example `0`;
  - a list with the accessible name "Server notes", one list item per note the server holds, in the
    order the server first received them, each with the text `TITLE: BODY` (for example
    `Shopping: Milk, eggs, bread`).

## The list page (`/`)

- A heading (level 1) "Notes".
- A list with the accessible name "Notes", one list item per note on the device, in the order they
  were added. Each item holds a link whose accessible name is the note's title and whose `href` is
  `/notes/ID` (for example `/notes/n1`).
- A form with the accessible name "New note" holding a text field "Title", a multi-line text field
  "Body" and a button "Add note".
  - Title is required (after trimming spaces). Submitting without one adds nothing and shows an
    alert (`role="alert"`) "Title is required".
  - A valid submit adds the note as the last item at once, records one change, empties both fields
    and stays on the list page. Body may be empty.

## The note page (`/notes/ID`)

- A heading (level 1) whose text is the note's title.
- A form with the accessible name "Edit note" holding a text field "Title" and a multi-line text
  field "Body", filled with the note's values, a button "Save" and a button "Delete note".
- A link "Back to notes" to `/`.
- "Save" applies the same rule as adding (alert "Title is required", nothing saved when wrong).
  Otherwise the note is updated on the device at once, one change is recorded, the page stays on the
  note and the heading shows the new title. Saving when neither field differs from the note records
  no change.
- "Delete note" removes the note from the device at once, records one change and goes to `/`.
- When no note has that id, the page shows a heading (level 1) "Note not found" and the link
  "Back to notes".

## The server

Two calls:

- `saveNote({ id, title, body, idempotencyKey })` creates the note with that id or replaces its
  title and body. Answers success after 300 ms.
- `deleteNote({ id, idempotencyKey })` removes the note with that id if the server has it. Answers
  success after 300 ms.

The server applies a call at the moment it answers. Each successful answer adds 1 to "Server calls".
If the server has already handled that idempotency key, it answers success without changing its
notes (the call still adds 1 to "Server calls").

While the server is switched off, every call fails after 100 ms, changes nothing and is not counted
in "Server calls".

## Sending changes

- Each add, each save that changes something and each delete is one change. It gets a new unique
  idempotency key when it is recorded, and it keeps that key until it reaches the server. An add or
  a save sends `saveNote` with the note's title and body as they were when the change was recorded;
  a delete sends `deleteNote`.
- Changes are sent one at a time, oldest first. A change is removed from the waiting changes (and
  "Waiting to send" goes down by 1) only when its call answers success; then the next change is
  sent.
- Sending starts as soon as there is a waiting change and the page is loaded. When a call fails,
  the same change is sent again 1000 ms later. Pressing "Go online" sends the oldest waiting change
  right away, unless a call is already under way. There is never more than one call under way.
- A reload while a call is under way loses nothing: the change is still waiting after the reload
  and is sent again with the same idempotency key.
