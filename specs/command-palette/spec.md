# Command palette

A small workspace page whose actions are run from a command palette. Everything is kept in the
page's memory; there is no server and nothing survives a reload.

## Starting data

- Files, in this order: `README.md`, `notes.txt`.
- Theme: `Light`.
- Account: signed in as `Ada Lovelace`.
- Commands, always in this order: `New file`, `Open settings`, `Toggle theme`, `Sign out`.

## The page

- A heading (level 1) "Workspace".
- A list with the accessible name "Files", one list item per file, in the order they were created.
  Each item's text is exactly the file name.
- A paragraph whose text is "Theme: Light" or "Theme: Dark".
- A paragraph whose text is "Signed in as Ada Lovelace", or "Signed out" once signed out.
- A button "Command palette" that opens the palette.

## Opening the palette

- The palette opens when the button "Command palette" is clicked, or when Ctrl+K is pressed while
  focus is anywhere on the page. The key press must not do anything else (prevent its default).
- Ctrl+K while the palette is already open does nothing: it stays open and the filter text is
  unchanged.
- The palette is a modal dialog with the accessible name "Command palette". It holds:
  - a text field (`role="textbox"`) with the accessible name "Filter commands";
  - a listbox with the accessible name "Commands" holding one option (`role="option"`) per matching
    command, in the command order above. Each option's accessible name is exactly the command name.
- Every time the palette opens, the filter field is empty, all four options are shown, the first
  option is the active one, and focus is in the filter field.

## Filtering

- An option is shown when its command name contains the filter text, ignoring case and ignoring
  spaces at the start and end of the filter text. For example `T` shows "Open settings",
  "Toggle theme" and "Sign out"; `FILE` shows only "New file".
- When no command matches, the listbox has no options and the dialog shows the text
  "No matching commands".
- Whenever the filter text changes, the first shown option becomes the active one.

## Moving and running

- Exactly one shown option is active (when there is at least one); it has `aria-selected="true"`
  and every other option has `aria-selected="false"`. Focus stays in the filter field while moving.
- ArrowDown makes the next shown option active; from the last option it goes to the first.
  ArrowUp makes the previous shown option active; from the first option it goes to the last.
- Enter runs the active command. Clicking an option runs that option's command. With no options,
  Enter does nothing and the palette stays open.
- Running a command closes the palette and then shows its toast.
- Escape closes the palette without running anything.
- Whenever the palette closes, focus returns to the element that was focused when it opened (the
  button "Command palette" when it was opened by clicking it).

## Commands

| Command | Effect | Toast text |
| --- | --- | --- |
| New file | Adds `Untitled N` as the last item of "Files". N is 1 for the first file made this way, then 2, 3 and so on. | `Created Untitled N` (the same N) |
| Open settings | Nothing else changes. | `Settings opened` |
| Toggle theme | The theme paragraph switches between "Theme: Light" and "Theme: Dark". | `Switched to dark theme` or `Switched to light theme` (the new theme) |
| Sign out | The account paragraph becomes "Signed out" (and stays so if run again). | `You have been signed out` |

## Toast

- A toast is an element with `role="status"` and the accessible name "Notification" whose text is
  exactly the toast text. There is none when the page loads.
- A toast stays visible for 3000 ms and is then removed.
- Only one toast exists at a time: a new toast replaces the current one and its 3000 ms start
  again.
