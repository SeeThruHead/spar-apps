# Sales dashboard

A single page that shows monthly sales for three regions as a bar chart, a line chart, a table and a
total. The numbers come from a server. There is no real server: it is a call that answers after a
delay, described below. The filter (region and month range) lives in the page address.

## Data on the server

Six months, January to June 2026, for three regions. Months are identified as `YYYY-MM` and shown
as a three-letter English month name, a space and the year (for example `2026-03` is shown as
`Mar 2026`).

| Month | North | South | West |
| --- | --- | --- | --- |
| 2026-01 | 120 | 90 | 60 |
| 2026-02 | 135 | 95 | 70 |
| 2026-03 | 150 | 110 | 65 |
| 2026-04 | 140 | 105 | 80 |
| 2026-05 | 160 | 120 | 85 |
| 2026-06 | 175 | 130 | 100 |

Regions are identified as `north`, `south` and `west` and shown as `North`, `South` and `West`.
They are always listed in that order.

## The server call

`fetchSales(region, from, to)` where `region` is `all`, `north`, `south` or `west`, and `from` and
`to` are months (`YYYY-MM`, `from` not after `to`). It answers after **300 ms** with a list of
entries `{ month, region, sales }`, one for every month from `from` to `to` inclusive and every
asked region (all three for `all`), ordered by month and, within a month, by region. It never
fails.

- One call is made for each filter (region, from, to) that the page needs to show and has not yet
  received an answer for. Answers are remembered for as long as the page is open: showing a filter
  whose answer was already received again shows its numbers at once, with no new call and no
  loading text.
- While the call for the current filter is out, the text `Loading sales…` is shown and the table,
  both charts and the total are not shown.
- If the filter changes while a call is out, the answer to the earlier call is never shown for the
  new filter; only the numbers for the current filter are ever shown.

## The filter and the address

The filter is read from the address's search parameters:

- `region`: `all`, `north`, `south` or `west`. Missing or any other value means `all`.
- `from`: a month from `2026-01` to `2026-06`. Missing or any other value means `2026-01`.
- `to`: a month from `2026-01` to `2026-06`. Missing or any other value means `2026-06`.

Opening the page with no search parameters leaves the address as it is. Whenever the user changes
one of the controls below, the address is changed to hold all three parameters in this order and
form: `?region=north&from=2026-01&to=2026-06`. Each change adds a browser history entry, so the
browser's Back button returns to the previous filter, and the controls, table, charts and total
follow the address.

## The page

- A heading (level 1) "Sales".
- A select "Region" with the options, in order, "All regions" (value `all`), "North", "South" and
  "West" (values `north`, `south`, `west`).
- A select "From" and a select "To", each with the options "Jan 2026", "Feb 2026", "Mar 2026",
  "Apr 2026", "May 2026" and "Jun 2026" (values `2026-01` to `2026-06`).
- The three selects always show the current filter.

The shown regions are all three when the region is `all`, otherwise the one chosen region. The
shown months are `from` to `to` inclusive. A month's total is the sum of the shown regions' sales
in that month.

When the numbers for the current filter are available:

### Table

A table with the accessible name "Monthly sales". Header cells: "Month", then one per shown region
("North", "South", "West", or just the one chosen), then "Total". One row per shown month, in month
order. Each row holds the month (for example `Mar 2026`), each shown region's sales and the month's
total, as plain whole numbers.

### Total

A status element (`role="status"`) with the accessible name "Total sales" whose text is the sum of
all numbers shown for the shown regions and months, as a plain whole number without separators,
for example `1990`.

### Bar chart

An SVG drawing with `role="group"` and the accessible name "Monthly totals". It holds one bar per
shown month, in month order from left to right. Each bar is a rectangle with `role="img"`, the
accessible name `MONTH: TOTAL` (for example `Mar 2026: 325`) and is reachable with the Tab key.
Bars stand on a common baseline and each bar's height is proportional to its month's total, so the
largest total has the tallest bar.

A tooltip (`role="tooltip"`) appears while the pointer is over a bar or while a bar has keyboard
focus. Its text is the same as that bar's accessible name, for example `Mar 2026: 325`. Only one
tooltip is shown at a time. It disappears when the pointer leaves the bar, when the bar loses focus,
or when Escape is pressed.

### Line chart

An SVG drawing with `role="img"`, with one line per shown region, each going through that region's
sales for the shown months from left to right. Its accessible name lists its values, exactly in
this form:

`Sales by region. REGION: MONTH SALES, MONTH SALES. REGION: MONTH SALES, MONTH SALES.`

that is, the words `Sales by region.`, then for each shown region in order: a space, the region's
shown name, a colon, then the shown months as `MONTH SALES` joined by `, `, ending with a full stop.
With region `north` from `2026-02` to `2026-03` it is:

`Sales by region. North: Feb 2026 135, Mar 2026 150.`

## A range that runs backwards

When `from` is after `to`, no call is made, the table, charts, total and loading text are not shown,
and an alert (`role="alert"`) says "The start month is after the end month". The address still
follows the controls as described above.
