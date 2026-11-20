# Mail inbox

A mail inbox with two folders, Inbox and Archive. It has two pages: the message list at `/` and a
message page at `/m/ID`, where ID is a message's id. Messages come from a server. There is no real
backend: the server is a set of calls that answer after a fixed delay.

## Starting data

Five messages. This order (by id) is the order messages are always listed in, in either folder:

| id | From | Subject | Body | Folder | Read |
| --- | --- | --- | --- | --- | --- |
| 1 | Ada Lovelace | Engine notes | The analytical engine draft is attached. | Inbox | no |
| 2 | Grace Hopper | Compiler meeting | Can we move the meeting to Thursday? | Inbox | no |
| 3 | Alan Turing | Lunch on Friday | Shall we try the new place on Friday? | Inbox | yes |
| 4 | Katherine Johnson | Trajectory figures | The figures for the launch are checked. | Archive | no |
| 5 | Edsger Dijkstra | Old thread | Closing this thread. | Archive | yes |

## The server

The server's data lives outside the page: it survives reloads of the page. When the browser's
storage for the site is empty, the server holds exactly the starting data above.

Each call reads or changes the server's data at the moment it answers, not when it is made. A call
that has not answered when the page is reloaded or closed is lost and has no effect on the server.

| Call | Answer | Delay |
| --- | --- | --- |
| `listMessages()` | every message: id, from, subject, body, folder, read | 300 ms |
| `getMessage(id)` | that message, or "not found" | 300 ms |
| `markRead(id)` | sets the message to read; answers "ok" | 300 ms |
| `archive(id)` | sets the message's folder to Archive; answers "ok" | 2000 ms |
| `unarchive(id)` | sets the message's folder to Inbox; answers "ok" | 2000 ms |

`archive` and `unarchive` may be called for a message already in the target folder; they just
answer "ok".

## On every page

- A status element (`role="status"`) with the accessible name "Sync". Its text is
  `All changes saved` when no archive or undo change is waiting, otherwise `Saving 1 change` or
  `Saving N changes` (N being the number waiting, for example `Saving 2 changes`).

## The list page (`/`)

- A heading (level 1) "Mail".
- Two buttons, "Inbox" and "Archive", that choose the folder shown. The chosen one has
  `aria-pressed="true"`, the other `aria-pressed="false"`. Inbox is chosen when the page loads.
  Choosing a folder does not change the address and does not call the server.
- On load the page calls `listMessages()` once and shows the text `Loading messages` until it
  answers. Moving between the two pages afterwards does not call `listMessages()` again; the page
  keeps the list and applies its own changes (read, archive, undo) to it.
- Once the messages are loaded:
  - A status element with the accessible name "Inbox unread" whose text is the number of unread
    messages in Inbox, and one with the accessible name "Archive unread" for Archive. At the start
    these are `2` and `1`.
  - A list (`role="list"`) with the accessible name "Messages", holding one list item per message in
    the chosen folder, in id order. Each item contains a link whose accessible name is the message's
    subject and which goes to `/m/ID`, the sender's name, and the text `Unread` when the message is
    unread (nothing like it when read). In the Inbox folder each item also has a button
    "Archive SUBJECT" (for example "Archive Engine notes"); items in the Archive folder have no
    button.
  - When the chosen folder has no messages, the text `No messages` is shown instead of the list.

## The message page (`/m/ID`)

- A link "Back to inbox" that goes to `/` (Inbox chosen).
- The page calls `getMessage(ID)` and shows the text `Loading message` until it answers.
- When found: a heading (level 1) with the subject, the text `From: NAME` (for example
  `From: Ada Lovelace`) and the body as a paragraph.
- When not found: a heading (level 1) "Message not found".
- Opening a message marks it read: if it was unread, the page counts it as read at once (it no
  longer shows `Unread` in the list and the unread counts go down by one) and calls `markRead(ID)`.
  This works the same for messages in either folder. This call is made once and is not repeated
  after a reload.

## Archiving and undo

- "Archive SUBJECT" moves the message to Archive in the page at once: it leaves the Inbox list and
  the unread counts change if it was unread. It then sends `archive(id)` to the server (see below).
- At the same time a toast appears: a status element with the accessible name "Notification",
  holding the text `Message archived` and a button "Undo". It disappears 5000 ms after it appeared,
  or when "Undo" is pressed. Archiving another message replaces it with a new toast (and a new
  5000 ms) whose "Undo" refers to the newest archived message. The toast does not survive a reload.
- "Undo" moves that message back to Inbox in the page at once (in its id position, counts updated)
  and sends `unarchive(id)` to the server.

### Sending changes

- Archive and undo changes are sent in the order they were made, one at a time: the next call is
  made only once the previous one has answered. A change counts as waiting (see "Sync") from the
  moment it is made until its call has answered.
- Waiting changes survive reloads of the page. After a reload the page shows the messages as
  `listMessages()` answers them with every waiting change applied on top, so the user sees the
  same folders as before the reload; "Sync" still counts them, and the page sends them again,
  starting with the first one not yet answered.
