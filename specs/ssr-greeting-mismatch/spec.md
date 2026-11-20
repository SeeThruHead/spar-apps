# Start page

A start page that greets the user, shows today's date, counts the open tasks and lists the five
newest tasks. The page is drawn on the server and sent to the browser complete; the browser then
takes it over and runs it. There is no real backend: the one server call below is a call that
answers after a delay.

## Starting data

Eight tasks:

| Title | Created | Status |
| --- | --- | --- |
| Renew domain | 2026-03-02 | open |
| Write release notes | 2026-03-09 | done |
| Fix login timeout | 2026-03-05 | open |
| Order new laptops | 2026-02-26 | done |
| Plan team offsite | 2026-03-11 | open |
| Update privacy policy | 2026-03-07 | open |
| Review Q1 budget | 2026-03-10 | done |
| Archive old tickets | 2026-02-20 | done |

## Server call

- `countOpenTasks()` answers after **200 ms** with the number of tasks whose status is `open`. With
  the starting data the answer is always `4`.

## The page

- The document title is "Dashboard".
- A heading (level 1) holding the greeting, exactly one of:
  - "Good morning" when the hour is 5 to 11 (05:00 to 11:59),
  - "Good afternoon" when the hour is 12 to 17 (12:00 to 17:59),
  - "Good evening" for every other hour (18:00 to 04:59).
- Directly under it, a paragraph with the text "Today is DATE", where DATE is written as
  `WEEKDAY, DAY MONTH YEAR` in English, the day without a leading zero, for example
  "Today is Friday, 20 November 2026" or "Today is Monday, 2 March 2026".
- The greeting and the date are worked out from the current time on the local clock at the moment
  the page is drawn.
- A status element (`role="status"`) with the accessible name "Open tasks".
  - While a count is under way its text is exactly "Counting open tasks…" (with the single
    ellipsis character `…`).
  - When `countOpenTasks()` answers, its text becomes "N open tasks", for example "4 open tasks"
    ("1 open task" when the answer is 1).
- A button "Refresh count". It is disabled while a count is under way and enabled otherwise.
- A heading (level 2) "Newest tasks" and, under it, a list with the accessible name "Newest tasks".
  It holds the five tasks with the latest Created dates, newest first. Each list item's text is
  exactly "TITLE (STATUS)", for example "Plan team offsite (open)". Created dates are not shown.

## Drawing and taking over

- The page as sent by the server already holds the greeting, the date, the "Newest tasks" list
  and the status reading "Counting open tasks…" with the "Refresh count" button disabled.
- As soon as the browser has taken the page over, it calls `countOpenTasks()` once; 200 ms later the
  status shows "4 open tasks" and the button becomes enabled.

## Refreshing

- Clicking "Refresh count" sets the status back to "Counting open tasks…", disables the button and
  calls `countOpenTasks()` again. When it answers (200 ms later) the status shows the new answer
  ("4 open tasks") and the button is enabled again.
- Nothing else on the page changes when refreshing.
