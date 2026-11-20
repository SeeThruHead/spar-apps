# Store finder

A page listing a chain's stores. Choosing a store selects it and shows its details, which come from
a server. There is no real backend: the server is one call that answers after a delay, kept in the
page's memory.

## Starting data

Four stores, in this order. The page knows only the id and name of each store; the rest is held by
the server.

| Id | Name | Address | Hours | Phone |
| --- | --- | --- | --- | --- |
| 1 | Harbour Street | 12 Harbour Street, Portview | 08:00-20:00 | 555-0101 |
| 2 | Mill Lane | 4 Mill Lane, Oakford | 09:00-18:00 | 555-0102 |
| 3 | Station Road | 87 Station Road, Ashby | 07:00-22:00 | 555-0103 |
| 4 | Market Square | 1 Market Square, Ellmere | 10:00-17:00 | 555-0104 |

No store is selected when the page loads.

## The server

- `getStore(id)` answers after 300 ms with `{ id, name, address, hours, phone, served }` for that
  store, using the values in the table above.
- The server counts every `getStore` call it receives, starting at 0 when the page loads. `served`
  in each answer is that count, including the call being answered (the first answer ever has
  `served: 1`, the second `served: 2`, and so on).

## The page

- A heading (level 1) "Store finder".
- A status element (`role="status"`) with the accessible name "Server calls" whose text is the
  `served` value of the most recent `getStore` answer received, or `0` before any answer has
  arrived. Every answer updates it, including answers that are otherwise ignored (see below).
- A list with the accessible name "Stores" holding one item per store, in the order above. Each item
  holds a button whose accessible name is the store's name (for example "Harbour Street"). The
  button of the selected store has `aria-pressed="true"`; every other store button has
  `aria-pressed="false"`.
- A region (`role="region"`) with the accessible name "Selected store", named by a heading
  (level 2) "Selected store" inside it. Below that heading:
  - with no store selected, the text "No store selected";
  - with a store selected, a heading (level 3) with the store's name, then:
    - while its details are not known yet, the text "Loading...";
    - once they are known, three lines: "Address: ADDRESS", "Hours: HOURS" and "Phone: PHONE"
      (for example "Address: 12 Harbour Street, Portview", "Hours: 08:00-20:00",
      "Phone: 555-0101").

## Selecting a store

- The page keeps one value, the selected store: its id and name, plus its details once they are
  known. Choosing a store's button makes that store the selected store, with no details yet.
- Whenever the selected store changes, the page calls `getStore` with its id.
- When the answer arrives, its address, hours and phone are written into the selected store, and
  the region shows them.
- Choosing the store that is already selected changes nothing.
- If an answer arrives for a store that is no longer the selected store, its details are ignored
  (the region keeps showing the store that is selected now).
