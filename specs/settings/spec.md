# Account settings

A settings area with three pages, a side navigation, and a form on two of the pages. There is no
real backend: the "server" is a set of calls kept in the page's memory that answer after the delays
given below. Server data lives only as long as the page is loaded; a full reload starts over from
the starting data.

## Addresses

| Address | Shows |
| --- | --- |
| `/settings/profile` | the Profile page |
| `/settings/notifications` | the Notifications page |
| `/settings/security/sessions` | the Sessions page |

- `/`, `/settings` and `/settings/security` replace themselves with `/settings/profile`,
  `/settings/profile` and `/settings/security/sessions` respectively (the address bar shows the new
  address).
- Any other address starting with `/settings/` shows the frame below with, in place of a page, a
  heading (level 2) "Not found" and the text "There is no settings page here."
- Moving between pages through the links happens inside the loaded page (no full reload), so server
  data changed earlier is still there.

## The frame (on every settings page)

- A heading (level 1) "Settings".
- A paragraph with the text "Signed in as NAME", where NAME is the display name the server
  currently holds (at the start "Ada Lovelace"). It changes only when a profile save succeeds.
- A navigation landmark (`<nav>` or `role="navigation"`) with the accessible name "Settings",
  holding three links in this order:
  - "Profile" → `/settings/profile`
  - "Notifications" → `/settings/notifications`
  - "Sessions" → `/settings/security/sessions`
- The link for the page being shown has `aria-current="page"`; the other links have no
  `aria-current`.
- Next to the navigation, the current page.

## Server

### Starting data

Profile:

| Field | Value |
| --- | --- |
| Display name | `Ada Lovelace` |
| Email | `ada@example.test` |
| Bio | `Mathematician and writer.` |

Notification switches, in this order:

| Name | Starts |
| --- | --- |
| Comments | on |
| Mentions | on |
| Weekly summary | off |
| Product news | off |

Sessions, in this order:

| Id | Device | Place | Note |
| --- | --- | --- | --- |
| s1 | Firefox on Linux | Berlin | This device |
| s2 | Safari on iPhone | Hamburg | Last active 2 hours ago |
| s3 | Chrome on Windows | Munich | Last active 3 days ago |

### Calls

| Call | Delay | Answer |
| --- | --- | --- |
| `getProfile()` | 0 ms | the current profile |
| `getNotifications()` | 0 ms | the current value of each switch |
| `listSessions()` | 0 ms | the current sessions, in order |
| `saveProfile({ displayName, email, bio })` | 400 ms | `{ ok: false, error: "That email is already in use" }` when `email` is exactly `taken@example.test`; otherwise stores the three values and answers `{ ok: true }` |
| `saveNotifications({ comments, mentions, weekly, news })` | 400 ms | stores the four values and answers `{ ok: true }` |
| `revokeSession(id)` | 400 ms | removes that session and answers `{ ok: true }` |

Each page reads what it shows from the server when it is opened, so a page always opens showing the
values the server holds at that moment.

## Profile page

- A heading (level 2) "Profile".
- A form with the accessible name "Profile" holding:
  - a text field "Display name",
  - a text field "Email",
  - a multi-line text field "Bio",
  - a button "Save profile".
- The fields start with the server's values.
- A status element (`role="status"`) with the accessible name "Save status", empty at first.

Saving ("Save profile" or Enter in a single-line field):

- Display name is required (a value of only spaces counts as empty). Email must contain `@`.
- With a problem, nothing is sent and each problem shows in an alert (`role="alert"`):
  "Display name is required" and/or "Email must contain @". Both show when both are wrong.
- Otherwise `saveProfile` is called with the three values. While it is waiting, "Save profile" is
  disabled and the status reads "Saving…". Any earlier alerts are removed.
- When it answers `{ ok: true }`: the status reads "Profile saved", the button is enabled again, the
  form's values become the saved values, and the frame's "Signed in as NAME" shows the new display
  name.
- When it answers `{ ok: false, error }`: the status is emptied, the button is enabled again, the
  field values stay as typed, and the error text shows in an alert.
- Changing any field after a save empties the status.

## Notifications page

- A heading (level 2) "Notifications".
- A form with the accessible name "Notifications" holding four switches (`role="switch"`, with their
  on/off state exposed as checked/unchecked) named, in this order, "Comments", "Mentions",
  "Weekly summary" and "Product news", and a button "Save notifications".
- The switches start with the server's values. Clicking a switch flips it.
- A status element (`role="status"`) with the accessible name "Save status", empty at first.
- "Save notifications" calls `saveNotifications` with the four values. While it is waiting the button
  is disabled and the status reads "Saving…". When it answers, the status reads
  "Notifications saved", the button is enabled again and the shown values become the saved values.
- Flipping any switch after a save empties the status.

## Leaving with unsaved changes

- The Profile and Notifications forms have unsaved changes when any shown value differs from the
  value the server held when the page was opened or last saved. Changing a value and changing it back
  leaves no unsaved changes.
- Following a link to another page while the current form has unsaved changes does not navigate yet.
  Instead a dialog with the accessible name "Unsaved changes" opens, with the text
  "You have unsaved changes. Leave this page?" and buttons "Leave" and "Stay". Focus moves into the
  dialog.
  - "Leave" closes the dialog and goes to the link's page. The changes are dropped: the server is not
    called, and coming back shows the server's values.
  - "Stay" or Escape closes the dialog; the address and the typed values stay as they were.
- Following a link without unsaved changes navigates at once, with no dialog.
- Following the link to the page already shown does nothing.
- The browser's back/forward buttons and reloading are not guarded.

## Sessions page

- A heading (level 2) "Sessions".
- A status element (`role="status"`) with the accessible name "Session count" whose text is the
  number of sessions, for example `3`.
- A list with the accessible name "Sessions" holding one list item per session, in the server's
  order. Each item shows the device, the place and the note (for example "Firefox on Linux",
  "Berlin", "This device").
- The item whose note is "This device" has no button. Every other item has a button
  "Revoke DEVICE", for example "Revoke Safari on iPhone".

Revoking:

- "Revoke DEVICE" opens a dialog with the accessible name "Revoke session", the text
  "Revoke DEVICE? That device will be signed out." and buttons "Revoke" and "Cancel". Focus moves
  into the dialog.
- "Cancel" or Escape closes the dialog and changes nothing; focus returns to the "Revoke DEVICE"
  button that opened it.
- "Revoke" calls `revokeSession` with that session's id. While it is waiting, the dialog stays open
  and its "Revoke" and "Cancel" buttons are disabled. When it answers, the dialog closes, the item
  is removed from the list and the count goes down by one.
- Revoked sessions stay gone when moving to another page and back.
