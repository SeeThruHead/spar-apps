# Board that syncs

A task board with three columns. Every card move shows at once on the board and is also sent to a
server through an outbox. A switch on the page says whether the page is online. There is no real
server: it is a call made inside the page that answers after a delay.

## Starting data

Columns, from left to right: `To do`, `Doing`, `Done`.

Cards, top to bottom in each column:

| Column | Cards |
| --- | --- |
| To do | Write report, Fix login bug, Plan sprint |
| Doing | Review design |
| Done | Set up CI |

The card "Review design" is locked on the server by `Sam`. Every other card is free.

## The page

- A heading (level 1) "Board".
- A switch (`role="switch"`) with the accessible name "Online". It starts on (checked). Clicking it
  turns it off; clicking again turns it back on.
- A status element (`role="status"`) with the accessible name "Pending moves" whose text is the
  number of moves in the outbox that the server has not answered yet, for example `0`.
- Three regions (`role="region"`), one per column, with the accessible names "To do", "Doing" and
  "Done", in that order. Each holds a heading (level 2) with the column name and a list whose items
  (`role="listitem"`) are that column's cards, top to bottom. An empty column has a list with no
  items.
- Each card's list item shows the card's title and one button per neighbouring column, named
  "Move TITLE to COLUMN", where TITLE is the card title and COLUMN the neighbouring column's name:
  - a card in To do has "Move TITLE to Doing";
  - a card in Doing has "Move TITLE to To do" and "Move TITLE to Done";
  - a card in Done has "Move TITLE to Doing".
- A list with the accessible name "Sync log". It starts with no items. Each server answer adds one
  item at the bottom (see below).

## Moving a card

- Clicking "Move TITLE to COLUMN" moves the card at once, online or offline: it leaves its column
  and becomes the last card of COLUMN.
- The move is also added at the end of the outbox, and "Pending moves" goes up by one.

## The server

There is one call, `move(card, to)`, where `card` is the card title and `to` the column name. It
answers after 400 ms with either:

- `{ "ok": true }` when the card is free, or
- `{ "ok": false, "lockedBy": "Sam" }` when the card is "Review design".

## Sending the outbox

- While the switch is on, the page sends the outbox one move at a time, oldest first. The next move
  is sent only after the answer to the previous one has arrived.
- While the switch is off, nothing is sent. Moves keep collecting in the outbox.
- When the switch is turned on again, sending resumes with the oldest waiting move.
- A move that was already sent when the switch is turned off still gets its answer and is handled
  normally; the moves after it wait.
- When an answer arrives, the move leaves the outbox and "Pending moves" goes down by one.

### Accepted

- The card stays where it is. The Sync log gets the item `Accepted: TITLE to COLUMN`.

### Refused

- The card goes back to the column it was in just before that move, as that column's last card.
- Any later moves of the same card still waiting in the outbox are dropped without being sent, and
  "Pending moves" goes down by their number too.
- The Sync log gets the item `Refused: TITLE to COLUMN`.
- A toast appears: an alert (`role="alert"`) with the text
  `Could not move TITLE: it is locked by Sam. The move was undone.` and a button "Dismiss".
  The toast stays until "Dismiss" is clicked, which removes it. Each refusal shows its own toast.

## Keeping the board

- The cards' positions, the moves still waiting in the outbox and the switch position survive a
  page reload. A move that was sent but not answered before the reload is still waiting after it
  and is sent again.
- The Sync log and toasts do not survive a reload; after a reload the Sync log is empty.
- After a reload with the switch on, sending of any waiting moves starts on its own.
