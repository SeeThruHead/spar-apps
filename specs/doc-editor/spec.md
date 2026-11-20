# Document editor

An editor for one document made of sections. Each section has a heading and body text. Sections can
be added, edited, moved and deleted; Undo and Redo step through every change; an outline lists the
headings and jumps to a section. The document is kept on the device; there is no server.

## Starting data

When nothing has been saved on the device yet, the document has three sections, in this order:

| Heading | Body |
| --- | --- |
| Introduction | This document describes the garden project. |
| Planting | Tomatoes go in the south bed in May. |
| Watering | Water the beds every second morning. |

## The page

- A heading (level 1) "Document".
- A button "Undo" and a button "Redo".
- A status element (`role="status"`) with the accessible name "Section count" whose text is the
  number of sections, for example `3`.
- A navigation landmark (`nav`) with the accessible name "Outline". It holds a list with one list
  item per section, in document order. Each item holds a button whose text and accessible name are
  that section's heading (for example a button "Planting"). The outline contains no headings.
- The page's main landmark (`main`) holds the sections, in document order, followed by the add form.
  The outline is not inside `main`.
- Each section is a `section` element with `role="region"` whose accessible name is always its saved
  heading (for example a region "Planting"), and which can receive focus from script
  (`tabindex="-1"`). Normally it shows:
  - a heading (level 2) with the section's heading text,
  - a paragraph with the section's body text,
  - buttons "Edit HEADING", "Move HEADING up", "Move HEADING down" and "Delete HEADING", where
    HEADING is the section's heading (for example "Move Planting up").
- "Move HEADING up" is disabled (`disabled` attribute) on the first section and "Move HEADING down"
  is disabled on the last section.
- After the sections, a form with the accessible name "Add section" holding a text field "Heading",
  a multi-line text field (`textarea`) "Body" and a button "Add section".

## Rules for a heading

These rules apply both when adding and when saving an edit:

- The heading is trimmed of surrounding spaces before it is checked and stored. The body is stored
  as typed and may be empty.
- An empty heading is refused with an alert (`role="alert"`) saying "Heading is required".
- A heading equal to another section's heading, ignoring upper and lower case, is refused with an
  alert saying "Another section already has that heading". When editing, the section's own current
  heading does not count as another section's.
- A refused submit changes nothing in the document. The alert disappears on the next successful
  submit of that form.

## Adding

- A valid submit of "Add section" adds a new section as the last one, empties both fields of the
  form, and updates the outline and the count.

## Editing

- "Edit HEADING" replaces that section's heading, body and buttons with a form with the accessible
  name "Edit section", holding a text field "Heading" and a multi-line text field "Body" filled with
  the section's values, a button "Save" and a button "Cancel". The section stays in place and keeps
  its region name.
- Focus moves to the form's "Heading" field when it opens.
- Only one section is edited at a time: choosing "Edit HEADING" on another section closes the open
  edit form without saving.
- "Cancel" closes the form and changes nothing.
- "Save" applies the heading rules (the alert shows inside the edit form and the form stays open when
  refused); otherwise it stores the new heading and body, closes the form, and the section, its
  buttons and the outline show the new heading.
- When the edit form closes through "Save" or "Cancel", focus moves to that section's
  "Edit HEADING" button (with its heading as it is now).

## Moving and deleting

- "Move HEADING up" swaps the section with the one before it; "Move HEADING down" swaps it with the
  one after it.
- "Delete HEADING" removes the section at once, without asking.

## Undo and Redo

- A change is any one of: adding a section, saving an edit, moving a section, deleting a section.
  Saving an edit counts as one change even when both heading and body changed. Saving an edit whose
  stored heading and body are exactly the same as before is not a change. Refused submits and
  "Cancel" are not changes.
- "Undo" puts the document back as it was before the most recent change not yet undone. Repeated
  presses go further back, one change at a time, down to the state at page load.
- "Redo" re-applies the most recently undone change. Repeated presses go forward one change at a
  time.
- Making a new change after undoing throws away everything that could have been redone.
- "Undo" is disabled when there is nothing to undo; "Redo" is disabled when there is nothing to redo.
- Pressing "Undo" or "Redo" closes any open edit form without saving it.
- The history starts empty every time the page loads: right after loading, both buttons are
  disabled.

## Outline

- The outline always lists the current headings in document order, including right after an undo or
  redo.
- Choosing an outline button moves focus to that section's region.

## Kept on the device

- After every change, undo and redo, the document (sections, their order, headings and bodies) is
  saved on the device. When the page is loaded again, the document is exactly as it was last left.
- Open edit forms, typed but unsubmitted text and the undo history are not kept.
