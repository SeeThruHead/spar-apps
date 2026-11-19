# Board

A board with three columns: "To do", "Doing" and "Done". Cards move one column at a time. The board
is kept on the device (local storage), so a reload shows the same board.

## Starting data

"To do" holds "Write the spec" and "Draw the screens", in that order. The other columns are empty.

## The page

- A heading (level 1) "Board".
- Three regions (`role="region"`) named "To do", "Doing" and "Done". Each has a heading (level 2)
  with its name, a status element named "COLUMN count" (for example "Doing count") with the number
  of cards in it, and a list of its cards in the order they arrived there.
- Each card is a list item showing its title, with the buttons that apply to it:
  - "Move TITLE right" unless the card is in "Done"
  - "Move TITLE left" unless the card is in "To do"
  - "Remove TITLE"
- A form named "Add card" with a text field "Title" and a button "Add card". A new card goes to the
  end of "To do" and the field is emptied. An empty or blank title adds nothing.

## Rules

- "Doing" holds at most 2 cards. Moving a third card into it (from either side) is refused: the
  card stays where it was and an alert (`role="alert"`) says "Doing is full (2 cards)". The alert
  goes away after the next move that works.
- Two cards cannot have the same title. Adding one that exists is refused with the alert
  "There is already a card called TITLE".
- These refusals are rules of the board itself, not of the buttons: nothing else that sends the same
  command may get past them.

## Keeping it

Every change is saved on the device as it happens. After a reload the columns, the order of the
cards and the counts are exactly as they were.
