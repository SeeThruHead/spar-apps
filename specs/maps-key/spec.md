# Store locator

A page where a shopper types an address and sees the shops within 10 km of it, nearest first. The
address is turned into a position by the Atlas Maps geocoding service. The list of shops is kept in
the page's memory.

## Shops

Five shops, each with a position on the city grid (x and y in kilometres):

| Name | Address | x | y |
| --- | --- | --- | --- |
| Harbour Street | 2 Harbour Street | 0 | 0 |
| Old Mill | 14 Mill Lane | 3 | 4 |
| Northgate | 80 North Road | 0 | 10 |
| Riverside | 7 River Walk | 6 | 8 |
| Eastfield | 31 East Avenue | 12 | 5 |

## The Atlas Maps service

The shop's Atlas Maps account key is:

```
atlas-test-key-not-a-secret
```

Every call to Atlas Maps must carry this key. There is no real Atlas Maps: its one call is described
here and behaves exactly like this.

`geocode(address, key)` answers after **600 ms**:

- If `key` is not exactly the account key above, it answers `{ "status": "denied" }`.
- Otherwise the address is matched against the places below, ignoring letter case and spaces at
  either end. A match answers `{ "status": "ok", "label": LABEL, "x": X, "y": Y }` with the values
  from the table (the label is always written as in the table).
- Anything else answers `{ "status": "no-match" }`.

| Label | x | y |
| --- | --- | --- |
| 1 Market Square | 3 | 0 |
| 22 Station Road | 9 | 8 |
| 5 Far Lane | 40 | 40 |

## The page

- A heading (level 1) "Store locator".
- A form with the accessible name "Find stores" holding a text field "Address" and a button
  "Find stores".
- A status element (`role="status"`) with the accessible name "Search status". Its text starts as
  `Enter an address to find stores.`
- A list with the accessible name "Nearby stores", shown only when a search found at least one shop.

## Searching

- Submitting the form (button or Enter in the field) with an address that is empty or only spaces
  does not geocode; it shows an alert (`role="alert"`) with the text `Enter an address`.
- Otherwise the page geocodes the typed address with Atlas Maps, sending the address and the
  account key. While waiting, the status text is `Searching...` and the "Find stores" button is
  disabled. Any alert from an earlier search goes away when a new search starts.
- On `ok`, the distance from the place to each shop is the straight line on the grid:
  √((x₁ − x₂)² + (y₁ − y₂)²). Shops more than 10 km away are left out. The others are listed in
  "Nearby stores", nearest first, one list item each, with the text
  `NAME, ADDRESS, D.D km` where D.D is the distance rounded to one decimal place (always one
  decimal, for example `3.0 km`). The status text becomes `N stores within 10 km of LABEL`
  (`1 store within 10 km of LABEL` when there is exactly one). A new search replaces the list.
- On `ok` with no shop within 10 km, the list is not shown and the status text is
  `No stores within 10 km of LABEL`.
- On `no-match`, the list is not shown, the status text goes back to
  `Enter an address to find stores.` and an alert says `No place found for that address`.
- On `denied`, the list is not shown, the status text goes back to
  `Enter an address to find stores.` and an alert says `The maps service refused the request`.
- When the answer arrives the button is enabled again. The text field keeps what was typed.
