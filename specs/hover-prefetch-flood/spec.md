# People directory

A directory of 200 people. Moving the pointer over a person's name opens a small card with that
person's details, which come from a server. There is no real server: the server is a single call,
described below, that answers after a delay.

## Starting data

The 200 names are part of the page from the start; no server call is needed to show the list.

First names, in this order (20):
`Ada`, `Alan`, `Barbara`, `Claude`, `Donald`, `Edsger`, `Frances`, `Grace`, `Hedy`, `Ivan`, `Joan`,
`Ken`, `Linus`, `Margaret`, `Niklaus`, `Ole`, `Radia`, `Sophie`, `Tim`, `Vint`.

Last names, in this order (10):
`Abbott`, `Baker`, `Carter`, `Dalton`, `Ellis`, `Foster`, `Garcia`, `Hughes`, `Ito`, `Jensen`.

People are numbered 1 to 200. Person number `n` (its id) has:

- first name: the first name at position `(n - 1) mod 20` (counting from 0);
- last name: the last name at position `floor((n - 1) / 20)` (counting from 0);
- full name: first name, a space, last name.

So person 1 is "Ada Abbott", person 2 is "Alan Abbott", person 20 is "Vint Abbott", person 21 is
"Ada Baker" and person 200 is "Vint Jensen". Every full name is different.

## The server

One call: `getCard(id)`. It answers after **300 ms**, always successfully, with the details of
person `id`:

| Field | Value |
| --- | --- |
| name | the full name |
| email | first name and last name in lower case joined by `.`, then `@example.test` (person 1: `ada.abbott@example.test`) |
| team | `Engineering`, `Design` or `Sales`: the one at position `(n - 1) mod 3` in that list (person 1: `Engineering`, person 2: `Design`, person 3: `Sales`) |
| office | `Room ` followed by `100 + n` (person 1: `Room 101`, person 200: `Room 300`) |

## The page

- A heading (level 1) "People".
- A status element (`role="status"`) with the accessible name "Server calls" whose text is the
  number of `getCard` calls the page has made since it loaded, for example `0` at the start. It goes
  up by one at the moment a call is made, not when it answers.
- A list with the accessible name "People" holding 200 list items, one per person, in id order
  (person 1 first). All 200 are on the page at once; there is no paging.
- Each list item holds one button whose accessible name is the person's full name, for example
  "Ada Abbott". Clicking it does nothing more than hovering it does.

## The card

- When the pointer moves over a name, or the name's button receives keyboard focus, the card opens
  for that person. Only one card is ever open.
- The card is an element with `role="dialog"` (not modal) whose accessible name is "NAME card", where
  NAME is the person's full name (for example "Ada Abbott card"). It is shown beside the list and
  never covers any name.
- The card's details come from `getCard(id)` for that person. While the details are not there, the
  card shows the text `Loading…` and nothing else.
- Once the details are there, the card shows, in this order:
  - a heading (level 2) with the full name;
  - `Email: EMAIL`;
  - `Team: TEAM`;
  - `Office: OFFICE`.

  For example, person 1's card shows "Ada Abbott", `Email: ada.abbott@example.test`,
  `Team: Engineering`, `Office: Room 101`.
- When the pointer leaves the name (and the button does not have focus), or the button loses focus
  (and the pointer is not over it), the card closes.
- Moving straight from one name to another closes the first card and opens the card for the new
  name. An answer for a person whose card is no longer open is never shown; it must not reopen a
  closed card or appear in another person's card.
