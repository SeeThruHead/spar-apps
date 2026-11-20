# Stock ticker

A live table of 5,000 stocks whose prices change while you watch. There is no real backend: the
server is two calls described below, each answering after a fixed delay. Everything else is kept
in the page's memory.

## Starting data

There are exactly 5,000 stocks, numbered n = 1 to 5000, in that order:

- Symbol: `S` followed by n padded with zeros to four digits: `S0001`, `S0002`, …, `S5000`.
- Name: `Company ` followed by n without padding: `Company 1`, `Company 2`, …, `Company 5000`.
- Starting price, in cents: `1000 + ((n × 7919) mod 90000)`.

Examples:

| n | Symbol | Name | Starting price |
| --- | --- | --- | --- |
| 1 | S0001 | Company 1 | 89.19 |
| 2 | S0002 | Company 2 | 168.38 |
| 4999 | S4999 | Company 4999 | 780.81 |
| 5000 | S5000 | Company 5000 | 860.00 |

## Server

- `getStocks()` answers 300 ms after it is called with the full list of 5,000 stocks (symbol, name,
  starting price). The page calls it once, when it opens.
- The price feed starts once `getStocks()` has answered. It delivers update number 1 200 ms later,
  and one more update every 200 ms after that, for as long as the page is open. Update number k
  (k = 1, 2, 3, …) concerns stock number `((k × 1237) mod 5000) + 1` and gives it a new price:
  its current price plus 1.00 when k is odd, its current price minus 0.50 when k is even.

So update 1 is for `S1238` (847.22 becomes 848.22), update 2 is for `S2475` (705.25 becomes
704.75), update 3 is for `S3712` (563.28 becomes 564.28). Within the first 5,000 updates no stock
is updated twice.

## The page

- A heading (level 1) "Stock ticker".
- A status element (`role="status"`) with the accessible name "Feed status". Its text is
  `Loading stocks…` until `getStocks()` has answered, then `Live`.
- A status element with the accessible name "Updates received" whose text is the number of feed
  updates received so far, starting at `0`.
- A status element with the accessible name "Rows shown" whose text is the number of stock rows
  currently in the table (`0` while loading, `5000` once loaded with no filter).
- A text field (`role="textbox"`) with the accessible name "Filter", empty at the start.
- A table with the accessible name "Stocks". Its header cells are "Symbol", "Name", "Price" and
  "Change". Below the header there is one row per stock shown, in stock-number order. In each row
  the symbol is a row header cell (`role="rowheader"`); name, price and change are ordinary cells.
  - Price is the current price with exactly two decimals and no currency sign, for example
    `89.19` or `860.00`.
  - Change is the current price minus the starting price, with two decimals: a leading `+` when
    above zero, a leading `-` when below zero, and `0.00` when equal. For example `+1.00`,
    `-0.50`, `0.00`.

## Live updates

The page keeps its list of 5,000 stocks. Whenever an update arrives from the feed, the page builds
the new list of stocks — the same list with that one stock's price replaced by the new price — and
the table is drawn from that new list. "Updates received" goes up by one.

## Filtering

- The table shows only the stocks whose symbol or name contains the text in "Filter", ignoring
  upper and lower case. Leading and trailing spaces in the filter are ignored. An empty filter
  shows all 5,000 stocks.
- The table follows the filter as the user types, on every keystroke; there is no button.
- "Rows shown" always equals the number of stock rows in the table.
- When no stock matches, the table has only its header row and the text `No stocks match` appears
  below the table.
- The feed keeps running while a filter is active. Stocks updated while hidden show their current
  price and change when they are shown again.
