# People search

A search box that searches as the user types.

## The server

The directory has these people: Ada Lovelace, Adam Smith, Adele Goldberg, Alan Turing, Alan Kay,
Barbara Liskov, Grace Hopper, Margaret Hamilton.

`search(text)` gives the people whose name contains the text, ignoring case, in the order above.
How long it takes depends on how much it has to look through:

- a text of 1 character: 900 ms
- a text of 2 characters: 500 ms
- a text of 3 or more characters: 100 ms

An empty text is never sent; the list is simply empty.

## The page

- A heading (level 1) "People".
- A search field (`role="searchbox"`) named "Search people".
- Every keystroke searches the server for what is in the field, and the list shows what came back.
- A list named "Results" with one list item per person found, showing the full name.
- A status element named "Search state" with one of these texts:
  - `Type to search` when the field is empty
  - `Searching` while a search for the current text is running
  - `N found for "TEXT"` when the results on screen are for TEXT (for example `2 found for "alan"`)
