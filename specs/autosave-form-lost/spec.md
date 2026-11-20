# Profile

One page with a form for a person's profile. The form has no save button: it saves itself to the
server a moment after each change, and the page shows the values the server has saved.

There is no real backend. The server is a single call, described below, that answers after a
delay. The server keeps the saved profile in the page's memory; reloading the page starts again
from the starting data.

## Starting data

The server already holds this profile when the page opens, and the form starts filled with it:

| Field | Value |
| --- | --- |
| Name | Ada Lovelace |
| Email | ada@example.test |
| Phone | 555-0100 |
| City | London |
| Bio | Writes about engines. |

## The page

- A heading (level 1) "Profile".
- A form with the accessible name "Profile" holding five text fields, in this order, each with a
  visible label that is also its accessible name: "Name", "Email", "Phone", "City" and "Bio".
  "Bio" is a multi-line text field; the other four are single-line. There is no button in the form.
  Pressing Enter in a single-line field does not submit or reload anything.
- A status element (`role="status"`) with the accessible name "Save status". Its text is one of:
  - `Saved` when nothing is waiting to be saved and no save is running (this is the text when the
    page opens),
  - `Unsaved changes` when a save is due but has not started yet,
  - `Saving…` (with the single ellipsis character `…`) while a save call is running.
- A list with the accessible name "Saved profile" with exactly five items, in this order:
  `Name: VALUE`, `Email: VALUE`, `Phone: VALUE`, `City: VALUE`, `Bio: VALUE`, where VALUE is the
  value the server has saved for that field. When the page opens it shows the starting data, for
  example the first item is `Name: Ada Lovelace`.

## Saving

- Any change to any field (every keystroke, paste or deletion) makes the status `Unsaved changes`
  straight away and starts a 500 ms wait. Another change during the wait starts the 500 ms over;
  there is one wait for the whole form, not one per field.
- When the wait ends, a save starts: the page calls `saveProfile` with all five current field
  values. Only one save runs at a time; a save that becomes due while another is running starts as
  soon as the running one has answered.
- The fields stay enabled and editable at all times, including while a save is running.
- The "Saved profile" list does not change until the server answers.

### The server call

`saveProfile({ name, email, phone, city, bio })` answers after **600 ms** with the profile as the
server stored it:

```
{ name, email, phone, city, bio }
```

The server removes leading and trailing spaces from every value before storing it, so the stored
values can differ from the ones sent: sending city `"  Paris  "` stores and answers `"Paris"`. The
server never refuses a save; any value, including an empty one, is accepted.

### When the answer arrives

- The form fields and the "Saved profile" list show the values in the answer. For example, after
  typing `  Paris  ` into City and waiting, the City field holds `Paris` and the list shows
  `City: Paris`.
- The status becomes `Saved`, unless another save is due or starting, in which case it shows
  `Unsaved changes` or `Saving…` as described above.
