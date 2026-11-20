# Calendar

A month view of a calendar. Each month's events come from a server. There is no real server: it is
a set of calls that answer after a fixed delay, kept in the page's memory. Reloading the page
starts again from the starting data.

## Today

Today is always **19 November 2026** (a Thursday), whatever the real clock says.

## Addresses

- `/YEAR/MONTH` shows one month. YEAR is exactly four digits, MONTH is exactly two digits from `01`
  to `12`. Example: `/2026/11` is November 2026.
- `/` sends the browser to `/2026/11` (the address bar shows `/2026/11`).
- Any other address, including `/2026/13`, `/2026/00`, `/2026/1` and `/abc/11`, shows a heading
  (level 1) "Page not found" and a link "Go to today" that leads to `/2026/11`.

## Starting data on the server

| Date | Time | Title |
| --- | --- | --- |
| 2026-11-03 | 09:00 | Dentist |
| 2026-11-19 | 08:30 | Standup |
| 2026-11-19 | 12:00 | Lunch with Sam |
| 2026-11-19 | 17:15 | Yoga |
| 2026-11-27 | 18:00 | Book club |
| 2026-12-24 | 19:00 | Family dinner |
| 2026-12-31 | 23:00 | New Year party |

No other month has events.

## Server calls

- `listEvents(year, month)` answers after **300 ms** with every event of that month, each as a date
  (`YYYY-MM-DD`), a time (`HH:MM`) and a title.
- `addEvent(date, time, title)` answers after **300 ms** with the stored event. From then on it is
  part of its month.
- Neither call ever fails.

Each month is asked for at most once per page load. Showing a month that was already fetched shows
its events at once, without calling `listEvents` again and without the loading text. Events added
with `addEvent` appear in their month every time it is shown again. When the month changes before
an answer arrives, the late answer must never show its events in a different month.

## The month page

In this order:

- A heading (level 1) with the month name in English and the year, for example "November 2026".
- A link "Previous month" to the month before and a link "Next month" to the month after, using the
  two-digit month form. From `/2026/11` they lead to `/2026/10` and `/2026/12`; from `/2026/12`
  "Next month" leads to `/2027/01`; from `/2027/01` "Previous month" leads to `/2026/12`.
- A link "Today" to `/2026/11`.
- While `listEvents` for the shown month is pending: a status element (`role="status"`) with the
  text "Loading events". At any other time there is no element with that text.
- A grid (`role="grid"`) whose accessible name is the same as the heading, for example
  "November 2026".
- A button "Add event".
- The event list for the selected day (see below).

### The grid

- The first row holds seven column headers (`role="columnheader"`), Monday first:
  "Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun".
- Then one row (`role="row"`) per week, Monday to Sunday, from the week holding day 1 to the week
  holding the last day of the month. Every row has seven cells (`role="gridcell"`).
- Cells before day 1 and after the last day are empty: no text and no accessible name.
- Each day cell has the accessible name "D MONTH YEAR" with the day number without a leading zero,
  for example "3 November 2026" or "19 November 2026". Its visible text is the day number and, once
  the month's events are loaded and the day has any, the count: "1 event" or "N events" (for
  example "3 events"). Days without events show no count.
- November 2026 starts on a Sunday, so its grid has six week rows (seven rows with the header row);
  December 2026 starts on a Tuesday and has five week rows.
- The cell for today (19 November 2026) has `aria-current="date"`. No other cell has
  `aria-current`.

### The selected day

- Exactly one day cell is selected and has `aria-selected="true"`; the other day cells have
  `aria-selected="false"`.
- When a month is shown, the selected day is today if today is in that month, otherwise day 1.
  Changing month always applies this rule again.
- Clicking a day cell selects it and moves focus to it.
- The selected cell has `tabindex="0"`; every other cell has `tabindex="-1"`, so Tab reaches the
  grid only once, on the selected day.
- With focus on a day cell, these keys select a new day and move focus to it:
  - ArrowRight / ArrowLeft: the next / previous day.
  - ArrowDown / ArrowUp: the same weekday one week later / earlier.
  - Home / End: the first / last day of the month.
  A key that would leave the month does nothing (the selection and focus stay where they are).

### Event list for the selected day

- A heading (level 2) "Events on D MONTH YEAR", for example "Events on 19 November 2026".
- While the month is loading, nothing else is shown under the heading.
- Once loaded, if the day has events: a list (`role="list"`) with the accessible name "Events", one
  list item per event, sorted by time (events with the same time keep the order they were added).
  Each item's text is the time, one space, and the title, for example "08:30 Standup".
- Once loaded, if the day has no events: the text "No events" and no list.

## Adding an event

- "Add event" is disabled while the shown month is loading, and enabled otherwise.
- It opens a dialog with the accessible name "Add event" holding the text "On D MONTH YEAR" for the
  selected day (for example "On 19 November 2026"), an empty text field "Title", an empty text field
  "Time", a button "Save" and a button "Cancel".
- Focus moves into the dialog when it opens. Escape or "Cancel" closes it and adds nothing. When the
  dialog closes for any reason, focus returns to the "Add event" button.
- "Save" checks the fields:
  - Title, after trimming spaces, must not be empty; otherwise an alert (`role="alert"`) inside the
    dialog says "Title is required".
  - Time must be exactly two digits, a colon and two digits, with hours `00`–`23` and minutes
    `00`–`59` (for example `07:05` or `23:59`; `9:00` and `24:00` are wrong); otherwise an alert
    says "Time must be HH:MM".
  - Both alerts show when both are wrong. Nothing is sent while anything is wrong.
- When both are right, `addEvent` is called with the selected day, the time and the trimmed title.
  While it is pending, "Save" is disabled. When it answers, the dialog closes, the event appears in
  the selected day's list in its time order, and the day's count in the grid goes up by one.
