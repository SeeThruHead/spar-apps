# Click counters

A page with three counters, each with a plus and a minus button, a running total and a history of
the most recent changes. Everything is kept in the page's memory; there is no server.

## Starting data

Three counters, in this order:

| Name | Starting count |
| --- | --- |
| Apples | 2 |
| Pears | 0 |
| Plums | 5 |

The history starts empty.

## The page

- A heading (level 1) "Counters".
- For each counter, in the order above:
  - a group (`role="group"`) with the accessible name NAME (for example "Apples") holding:
  - the counter's name as visible text,
  - a status element (`role="status"`) with the accessible name "NAME count" whose text is the
    counter's current number only, for example `2`. Negative numbers are written with a leading
    hyphen-minus, for example `-1`,
  - a button with the visible text `−` and the accessible name "Decrease NAME",
  - a button with the visible text `+` and the accessible name "Increase NAME".
- A status element (`role="status"`) with the accessible name "Total" whose text is the running total
  only, for example `7`.
- A button "Reset all".
- A heading (level 2) "History", followed by a list with the accessible name "History".
- While the history is empty, the list has no items and the text "No changes yet" is shown. Once
  there is at least one entry, that text is not shown.

## Counting

- "Increase NAME" adds 1 to that counter. "Decrease NAME" subtracts 1 from it. There is no lower or
  upper limit; counters may go below zero.
- Each press adds one entry to the history (see below).

## Running total

- The page keeps a running total, which starts at `7`.
- Every press of an "Increase" button adds 1 to the running total, and every press of a "Decrease"
  button subtracts 1 from it.
- The "Total" status always shows the running total.

## Reset all

- "Reset all" puts every counter back to `0` and adds the entry "Reset all" to the history.
- It does this every time it is pressed, even when all counters are already `0`.

## History

- Each change adds one list item at the top of the "History" list, so the newest entry is first.
- The text of an entry is exactly:
  - for an increase: `NAME +1 (now N)`, for example `Apples +1 (now 3)`,
  - for a decrease: `NAME -1 (now N)`, for example `Pears -1 (now -1)`,
  - for "Reset all": `Reset all`.
  Here N is the counter's number after the change, and the sign in `-1` is a hyphen-minus.
- The list holds at most 20 entries. When a 21st entry is added, the oldest entry (the one at the
  bottom) is removed.
