# Share a document

A page showing one document, with a Share button that opens a share panel on top of the page. In
the panel you invite people by email and remove people who have access. There is no real server:
the two server calls below are simulated in the page and answer after the stated delays. Everything
is kept in the page's memory and resets when the page reloads.

## Starting data

The document is called `Quarterly plan`. Three people have access, in this order:

| Email | Role |
| --- | --- |
| mara@example.test | Owner |
| jun@example.test | Editor |
| lena@example.test | Viewer |

Roles you can give when inviting are `Viewer`, `Commenter` and `Editor`, in that order. `Owner` is
never offered.

## The page

- A heading (level 1) "Quarterly plan".
- A paragraph with the text "Draft numbers for the next quarter."
- A toggle button "Star" (`aria-pressed`), not pressed at the start. Each press flips it between
  pressed and not pressed.
- A status element (`role="status"`) with the accessible name "Access count" whose text is
  `N people have access`, where N is the number of people in the list, for example
  `3 people have access`. When N is 1 the text is `1 person has access`.
- A button "Share".

## The share panel

Pressing "Share" makes the share panel appear on top of the document, centred in the window. The
panel is not shown until then. It holds, in this order:

- A heading (level 2) "Share Quarterly plan".
- A text field "Email", empty.
- A select "Role" with the options `Viewer`, `Commenter`, `Editor`; `Viewer` is chosen.
- A button "Invite".
- A list with the accessible name "People with access", one list item per person, in the order
  they were added. Each item shows the person's email and role. Every item except the Owner's has
  a button "Remove EMAIL", for example "Remove jun@example.test". The Owner's item has no button.
- A button "Close", which hides the panel.

Opening the panel again shows the list as it was left, the Email field empty, Role set back to
`Viewer`, and no message or problem from before.

## Inviting

Pressing "Invite" reads the Email field, ignoring spaces at both ends.

- If the email is empty or has no `@`, nothing is sent and an alert (`role="alert"`) in the panel
  says "Enter an email address with @".
- Otherwise the page calls the server with `invite(email, role)`. While waiting for the answer,
  "Invite" and "Close" are disabled and the fields keep their values.
- `invite` answers after **600 ms**:
  - If the email is already in the list (letter case ignored), it answers with the error
    `EMAIL already has access`, EMAIL being the email as typed.
  - If the email ends with `@blocked.test`, it answers with the error
    `Invitations to blocked.test are not allowed`.
  - Otherwise it answers OK.
- On an error, nothing is added and the error text is shown in an alert in the panel. The Email
  field keeps its value.
- On OK, the person is added as the last list item with the chosen role, the Email field is
  emptied, Role goes back to `Viewer`, and a status element in the panel says
  `Invited EMAIL as ROLE`, for example `Invited sam@example.test as Editor`. The access count
  updates.
- A new press of "Invite" clears any earlier alert or status message in the panel.

## Removing

- "Remove EMAIL" calls the server with `remove(email)`, which always answers OK after **400 ms**.
  While waiting, that "Remove EMAIL" button is disabled.
- On the answer the item disappears from the list, the status element in the panel says
  `Removed EMAIL`, and the access count updates.
