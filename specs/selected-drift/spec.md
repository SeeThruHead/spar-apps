# Contacts

A contact list with a detail panel for one selected contact. The panel's details can be edited.
Everything is kept in the page's memory; there is no server.

## Starting data

Four contacts, in this order:

| Name | Email | Phone |
| --- | --- | --- |
| Ada Lovelace | ada@example.test | 555-0101 |
| Grace Hopper | grace@example.test | 555-0102 |
| Alan Turing | alan@example.test | 555-0103 |
| Katherine Johnson | katherine@example.test | 555-0104 |

No contact is selected when the page loads.

## The page

- A heading (level 1) "Contacts".
- A list (`role="list"`) with the accessible name "Contacts", one list item per contact in the order
  above. Each item holds:
  - a button whose accessible name is exactly the contact's name (for example "Ada Lovelace"). It has
    `aria-pressed="true"` when that contact is the selected one and `aria-pressed="false"` otherwise;
  - the contact's email as plain text;
  - a button "Rename NAME", where NAME is the contact's name (for example "Rename Ada Lovelace").
- A region (`role="region"`) with the accessible name "Contact details": the detail panel.

## The detail panel

- With no contact selected, the panel shows only the text "Select a contact".
- Clicking a contact's name button selects it and copies that contact into the panel. The panel
  keeps its own copy of the selected contact and shows:
  - a heading (level 2) with the copy's name;
  - a form with the accessible name "Edit contact" holding a text field "Name", an email field
    "Email" and a telephone field "Phone", filled with the copy's values;
  - a button "Save" and a button "Discard changes" inside that form;
  - a status element (`role="status"`) with the accessible name "Save status", empty at first.
- Selecting a different contact replaces the copy with the newly selected contact; any unsaved
  typing in the fields is dropped and the "Save status" is emptied.

### Saving

- "Save" checks the fields:
  - Name must not be empty (spaces alone count as empty). Otherwise an alert (`role="alert"`) in the
    panel says "Name is required".
  - Email must contain `@`. Otherwise an alert in the panel says "Email must contain @".
  - Both alerts show when both are wrong. When anything is wrong nothing is saved, the heading keeps
    the old name and the "Save status" stays empty.
- When the fields are valid, "Save" writes the field values into the panel's copy, the heading shows
  the new name, any alerts disappear and the "Save status" text becomes "Saved".
- Typing in any field after that empties the "Save status" again.

### Discarding

- "Discard changes" puts every field back to the copy's values (the values from the last save, or
  from selecting the contact if there was no save), removes any alerts and empties the
  "Save status".

## Renaming in the list

- "Rename NAME" turns that list item into an inline edit: the name button and the "Rename NAME"
  button are replaced by a text field "New name" filled with the contact's name, a button
  "Save name" and a button "Cancel rename". The email text stays visible.
- Only one item is renamed at a time: clicking "Rename" on another item cancels the open inline edit
  first.
- "Save name" with an empty name (spaces alone count as empty) keeps the inline edit open and shows
  an alert (`role="alert"`) in that item saying "Name is required".
- "Save name" with a non-empty name changes that contact's name in the list and closes the inline
  edit; the item shows its name button and its "Rename NAME" button again, with the new name.
- "Cancel rename" closes the inline edit and changes nothing.
