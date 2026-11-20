# Product page

A small shop with two products. A list page links to a page for each product. The product page
shows the product, its price, its stock and its reviews, which come from a server.

There is no real backend. The server is three calls kept in the page's memory; each answers after
a delay of 300 ms.

## Addresses

- `/` is the product list.
- `/products/ID` is the product page for the product with that ID, for example
  `/products/desk-lamp`.

## Starting data

Products:

| ID | Name | Description | Price (cents) |
| --- | --- | --- | --- |
| `desk-lamp` | Desk lamp | A brass lamp with an adjustable arm. | 4900 |
| `kettle` | Kettle | A 1.7 litre steel kettle. | 3250 |

Stock:

| ID | Available |
| --- | --- |
| `desk-lamp` | 12 |
| `kettle` | 0 |

Reviews, three per product, in this order:

| Product | Author | Rating | Text |
| --- | --- | --- | --- |
| `desk-lamp` | Mira | 5 | Bright and steady. |
| `desk-lamp` | Tom | 4 | Good, but the cable is short. |
| `desk-lamp` | Ines | 5 | Looks great on my desk. |
| `kettle` | Ravi | 3 | Boils fast, a bit loud. |
| `kettle` | Lena | 5 | Exactly what I needed. |
| `kettle` | Omar | 4 | Nice handle. |

## The server

Each call answers after 300 ms and never fails.

- `getProduct(id)` answers `{ id, name, description, priceCents }` for a known ID, and `null` for
  any other ID.
- `getStock(id)` answers `{ available }` for a known ID, and `null` for any other ID.
- `getReviews(id)` answers the list of that product's reviews, each `{ author, rating, text }`, in
  the order above. For any other ID it answers an empty list.

## The product list (`/`)

- A heading (level 1) "Products".
- A list with the accessible name "Products" holding one link per product, in the order of the
  table: "Desk lamp" going to `/products/desk-lamp` and "Kettle" going to `/products/kettle`.
- The list page uses no server call.

## The product page (`/products/ID`)

When the product page appears, it calls `getProduct(ID)`, `getStock(ID)` and `getReviews(ID)` and
passes what it got to the three parts below, each of which shows one answer. Every time the product
page appears (also when coming back to it, or moving to another product) it calls the server again
and shows only the answers for the ID in the address.

The page holds, in this order:

- A link "All products" going to `/`. It is shown as soon as the page appears.
- A region (`role="region"`) with the accessible name "Product":
  - While waiting for `getProduct`, its text is "Loading product…" (with a single ellipsis
    character `…`).
  - When the answer is a product: a heading (level 1) with the product's name, a paragraph with the
    description, and a paragraph "Price: €AMOUNT", where AMOUNT is the price in euros with two
    decimals and a dot, for example "Price: €49.00" for 4900 cents and "Price: €32.50" for 3250.
  - When the answer is `null`: the text "Product not found" and no heading.
- A region with the accessible name "Stock":
  - While waiting for `getStock`, its text is "Loading stock…".
  - When the answer has `available` above 0: "N in stock", for example "12 in stock".
  - When `available` is 0: "Out of stock".
  - When the answer is `null`: "Stock unknown".
- A region with the accessible name "Reviews":
  - A heading (level 2) "Reviews", shown at all times.
  - While waiting for `getReviews`, the text "Loading reviews…".
  - When the answer has reviews: a list with the accessible name "Reviews", one list item per review
    in the answered order. Each item's text is exactly `AUTHOR: RATING out of 5. TEXT`, for example
    "Mira: 5 out of 5. Bright and steady."
  - When the answer is empty: the text "No reviews yet." and no list.

The loading texts disappear once their answer has been shown.
