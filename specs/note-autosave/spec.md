# A note that saves itself

One note in a text area. It saves itself to the server as the person writes.

## The server

`save(text)` answers after 700 ms with the note as the server now holds it, `{ text, version }`.
The version starts at 0 and goes up by one with each save.

## The page

- A heading (level 1) "Note".
- A text area (`role="textbox"`) named "Note text", empty at the start.
- 400 ms after the last keystroke the page sends the text to the server. When the server answers,
  the editor shows the saved note.
- A status element named "Save state" with one of these texts:
  - `Nothing to save` at the start
  - `Unsaved changes` when the text differs from what was last sent
  - `Saving` while a save is running
  - `Saved, version N` when the server has answered and nothing has changed since
- A region named "Server copy" showing what the server holds: the saved text in a paragraph and a
  status element named "Server version" with the version number (`0` at the start).
