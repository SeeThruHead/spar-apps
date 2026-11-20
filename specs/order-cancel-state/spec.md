# Order tracking

A page that follows one order as it moves through its stages, and lets the customer cancel it.
There is no real backend: the server is a set of calls inside the page that answer after a delay,
plus a stream of status events. All times are in milliseconds.

## Starting data

One order on the server:

| Field | Value |
| --- | --- |
| id | `1042` |
| status | `Placed` |

The stages, in order, are `Placed`, `Packed`, `Shipped` and `Delivered`. An order can also be
`Cancelled`.

## The server

- `getOrder()` answers after 300 ms with `{ "id": 1042, "status": "Placed" }`.
- Status events: once `getOrder()` has answered, the server sends one status event every 2000 ms:
  `Packed` at 2000 ms, `Shipped` at 4000 ms and `Delivered` at 6000 ms after that answer. After
  `Delivered` it sends nothing more.
- `cancelOrder(1042)` answers after 500 ms with `{ "ok": true }`. As soon as the server receives
  this call it sends no further status events.

## The page

- A heading (level 1) "Order 1042".
- A status element (`role="status"`) with the accessible name "Order status" whose text is the
  order's current status. Before `getOrder()` has answered its text is `Loading…`. After that it is
  exactly one of `Placed`, `Packed`, `Shipped`, `Delivered` or `Cancelled`.
- A list with the accessible name "Activity". It starts empty and gets one list item appended to the
  end each time something happens, oldest first:
  - `Status: Placed` when `getOrder()` answers;
  - `Status: Packed`, `Status: Shipped`, `Status: Delivered` as each status event arrives;
  - `Cancel requested` at the moment `cancelOrder` is called;
  - `Status: Cancelled` when `cancelOrder` answers.
- A button "Cancel order".

## Following the order

- When the page opens it calls `getOrder()`; when it answers, the status shows `Placed`.
- Each status event that arrives replaces the shown status with the event's status.

## Cancelling

- "Cancel order" sends a cancel to the server: pressing it calls `cancelOrder(1042)` and adds
  `Cancel requested` to Activity.
- "Cancel order" is disabled before `getOrder()` has answered, while a `cancelOrder` call is waiting
  for its answer, and once the order is `Cancelled`.
- When `cancelOrder` answers `{ "ok": true }`, the status shows `Cancelled` and stays `Cancelled`.
