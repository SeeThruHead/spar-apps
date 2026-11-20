# Drawing pad

A pad of 32 by 32 square cells. Clicking a cell fills it or empties it, and Undo and Redo step back
and forward through the changes. Everything is kept in the page's memory; there is no server.

## Starting picture

All 1024 cells are empty.

## The page

- A heading (level 1) "Drawing pad".
- A status element (`role="status"`) with the accessible name "Filled cells" whose text is the
  number of filled cells, for example `0`.
- A status element (`role="status"`) with the accessible name "History" whose text is
  `Step N of M` (see History below), for example `Step 0 of 0`.
- A button "Undo" and a button "Redo".
- A group (`role="group"`) with the accessible name "Drawing pad" holding the 1024 cells, laid out
  as 32 rows of 32 cells, row 1 at the top and column 1 on the left. In the page's order the cells
  come row by row: all of row 1 from column 1 to 32, then row 2, and so on.
- Each cell is a button whose accessible name is "Row R, column C" (for example
  "Row 1, column 1", "Row 32, column 32") and which has `aria-pressed="true"` when filled and
  `aria-pressed="false"` when empty. Each cell is at least 12 by 12 pixels; a filled cell is drawn
  black and an empty cell white.

## Drawing

- Clicking a cell toggles it: an empty cell becomes filled, a filled cell becomes empty. The
  "Filled cells" count follows at once.

## History

- The pad keeps a history: a list of every picture the pad has shown, in order, starting with the
  starting picture. The pad always shows one picture of this list, the current one.
- Each click on a cell makes the new picture (the current one with that cell toggled), adds it to
  the list right after the current one and makes it current. If there were pictures after the
  current one (because of Undo), they are dropped first, so Redo has nothing left to do.
- "Undo" makes the previous picture in the list current. "Redo" makes the next picture current.
- There is no limit: every click can be undone, all the way back to the starting picture, and
  redone again.
- "Undo" is disabled when the current picture is the starting picture. "Redo" is disabled when the
  current picture is the last in the list.
- The "History" text is `Step N of M`, where M is the number of pictures in the list not counting
  the starting picture, and N is the position of the current picture, the starting picture being
  0. At the start it reads `Step 0 of 0`; after three clicks, `Step 3 of 3`; after one Undo
  more, `Step 2 of 3`.
