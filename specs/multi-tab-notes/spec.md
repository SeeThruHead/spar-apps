# Shared notes

A list of short notes. The notes are kept on the device, so they survive a reload and closing the
page, and they are shared by every open tab of the page on that device. There is no server.

## Starting data

When nothing has been kept on the device yet, the list holds two notes, in this order:

1. `Buy milk`
2. `Call the dentist`

Once the device holds notes (including an empty list after everything was deleted), those kept
notes are shown instead; the starting notes never come back on their own.

## The page

- A heading (level 1) "Notes".
- A status element (`role="status"`) with the accessible name "Note count" whose text is the number
  of notes, for example `2`.
- A list (`role="list"`) with the accessible name "Notes". One list item per note, oldest first,
  showing the note's text and a button "Delete TEXT", where TEXT is the note's text (for example
  "Delete Buy milk").
- When there are no notes, the list has no items and the text "No notes yet." is shown.
- A form with the accessible name "Add note" holding a text field "Note" and a button "Add note".

## Adding

- The text is trimmed of spaces at both ends before anything else.
- An empty text adds nothing and shows an alert (`role="alert"`) "Note cannot be empty".
- A text longer than 80 characters adds nothing and shows the alert
  "Note must be 80 characters or fewer". Exactly 80 characters is allowed.
- A text equal to a note already in the list adds nothing and shows the alert
  "That note is already on the list".
- A valid submit adds the note as the last item, empties the "Note" field and removes any alert.

## Deleting

- "Delete TEXT" removes that note at once, with no confirmation.

## Several tabs

- Every tab of the page open on the device shows the same list. A note added or deleted in one tab
  shows in every other open tab within one second, without reloading, and the "Note count" there
  follows.
- A tab opened later shows the current list.
- When two tabs change the list at the same moment, no change is lost:
  - Two tabs adding different notes at once both keep their note. Both notes end up after the notes
    that were there before, in the same order in every tab.
  - Two tabs adding the same text at once leave that note in the list only once.
  - One tab adding a note while another deletes a note leaves the new note added and the deleted
    note gone.
