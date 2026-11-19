# Orders table

A table of orders with a text filter, a status filter, sorting and pages. The orders come from a
server, one page at a time, and the filter, status, sort and page are in the address so a reload or
a shared link shows the same thing.

## Data

There are 200 orders, numbered 1 to 200. Order `n` has:

- id: `n`
- customer: `Customer ` followed by `n` padded to three digits (order 7 is `Customer 007`)
- status: `paid` when `n % 3 === 0`, `pending` when `n % 3 === 1`, `refunded` when `n % 3 === 2`
- total: `(n * 37) % 500 + 10` dollars, a whole number

## The server

One call, `orders({ text, status, sort, page })`, answering after 150 ms with
`{ rows, total }`:

- `text`: keep orders whose customer contains it, ignoring case. Empty keeps all.
- `status`: `all`, `paid`, `pending` or `refunded`.
- `sort`: `id` (ascending by id, the default) or `total` (descending by total, ties by ascending id).
- `page`: starts at 1. A page is 20 rows. `total` is how many orders matched before paging.

## The page

- A heading (level 1) "Orders".
- A search field (`role="searchbox"`) named "Filter by customer".
- A select named "Status" with options "All", "Paid", "Pending" and "Refunded".
- A select named "Sort by" with options "Order number" and "Total".
- A table named "Orders" with header cells "Order", "Customer", "Status" and "Total". Each row
  shows the id, the customer, the status word and the total as `$` and the number (`$47`).
- A status element named "Result count" with the text `N orders`, N being how many matched
  (`200 orders`).
- A navigation region named "Pages" with a button "Previous page", a button "Next page" and a
  status element named "Current page" with the text `Page P of T`.
- "Previous page" is disabled on page 1 and "Next page" is disabled on the last page.

## Behaviour

- The address carries the state as search params: `text`, `status`, `sort` and `page`, for example
  `/?text=01&status=paid&sort=total&page=2`. Params at their defaults (empty text, `all`, `id`,
  page 1) may be left out. Opening such an address shows that state, with the controls set to match.
- Changing the filter text, the status or the sort goes back to page 1.
- While a page is loading, the rows of the previous page stay on screen (the table is never empty
  between two pages that both have rows), and the table has `aria-busy="true"`. When the rows are
  in, `aria-busy` is `false`.
- When nothing matches, the table has no data rows and the text "No orders match" is shown.
- The browser's Back button returns to the previous state.
