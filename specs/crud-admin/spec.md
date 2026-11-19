# Staff directory

An admin screen for a staff list. Everything is kept in the page's memory; there is no server.

## Starting data

Three people, in this order:

| Name | Email | Role |
| --- | --- | --- |
| Ada Lovelace | ada@example.test | Engineer |
| Grace Hopper | grace@example.test | Manager |
| Alan Turing | alan@example.test | Engineer |

Roles are `Engineer`, `Manager` and `Designer`.

## The page

- A heading (level 1) "Staff".
- A status element (`role="status"`) with the accessible name "Staff count" whose text is the number
  of people, for example `3`.
- A table with the accessible name "Staff". Its header cells are "Name", "Email", "Role" and
  "Actions". One row per person, in the order they were added. Each person's row has a button
  "Edit NAME" and a button "Remove NAME", where NAME is the person's full name (for example
  "Edit Ada Lovelace").
- A form with the accessible name "Add person" holding a text field "Name", a text field "Email", a
  select "Role" (default `Engineer`) and a button "Add person".

## Adding

- Name is required. Email is required and must contain `@`.
- Submitting with a problem adds nobody and shows the problem in an alert (`role="alert"`):
  "Name is required" or "Email must contain @". Both show when both are wrong.
- A second person with an email already in the list is not added; the alert says
  "That email is already on the list".
- A valid submit adds the person as the last row, empties Name and Email, and puts Role back to
  `Engineer`.

## Editing

- "Edit NAME" opens a dialog with the accessible name "Edit person", holding the same three fields
  filled with that person's values, a button "Save" and a button "Cancel".
- Focus moves into the dialog when it opens. Escape or "Cancel" closes it and changes nothing.
  When the dialog closes, focus returns to the "Edit NAME" button that opened it.
- "Save" applies the same rules as adding (an alert inside the dialog, nothing saved when wrong),
  then closes the dialog and the row shows the new values.

## Removing

- "Remove NAME" opens a dialog with the accessible name "Remove person" and the text
  "Remove NAME?", with buttons "Remove" and "Cancel".
- "Remove" removes the row and closes the dialog. "Cancel" or Escape closes it and changes nothing.
