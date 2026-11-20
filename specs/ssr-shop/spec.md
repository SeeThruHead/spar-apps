# Shop

A small shop with a product list and a page for each product. Every page is drawn on the server
and arrives complete, with all its data already in it. After that the browser takes the page over,
and moving around the shop happens in the browser without loading whole new pages.

There is no real backend. The data lives behind three server calls, each of which answers after a
fixed delay. The server uses these same calls (with the same delays) when it draws a page, and the
browser uses them when it needs data it does not have yet.

## Starting data

Suppliers:

| id | Name | City |
| --- | --- | --- |
| `s1` | Northwind Metals | Sheffield |
| `s2` | Lakeside Ceramics | Stoke |

Products, in this order:

| id | Name | Price | Description | Supplier |
| --- | --- | --- | --- | --- |
| `1` | Steel Kettle | €39.00 | A 1.7 litre stovetop kettle. | `s1` |
| `2` | Cast Iron Pan | €54.00 | A 26 cm pan that lasts a lifetime. | `s1` |
| `3` | Stoneware Mug | €12.50 | Holds 350 ml and keeps tea warm. | `s2` |
| `4` | Serving Bowl | €24.00 | Hand-glazed, 22 cm across. | `s2` |

Prices are always shown exactly as in the table, for example `€12.50`.

## Server calls

| Call | Answers after | Answer |
| --- | --- | --- |
| `listProducts()` | 300 ms | every product as `{ id, name, price }`, in the order above |
| `getProduct(id)` | 300 ms | `{ id, name, price, description, supplierId }`, or "none" when no product has that id |
| `getSupplier(supplierId)` | 300 ms | `{ id, name, city }` |

A product's supplier can only be asked for once the product's answer is in, because the supplier id
comes from the product. So a product page needs `getProduct` and then `getSupplier`, one after the
other (600 ms in all).

Every answer the browser has (including the answers that came with the page from the server) stays
fresh for 60000 ms. While an answer is fresh, the browser does not make that call again and shows
the data at once. So moving between pages only waits for data the browser has not seen yet.

## Every page

- A header (`banner`) holding a link "Shop" that goes to `/`, and a status element
  (`role="status"`) with the accessible name "Basket count" whose text is the number of items in
  the basket, starting at `0`.
- The basket count is kept in the page's memory. It is kept when moving between pages inside the
  shop and goes back to `0` when the page is reloaded.

## The product list: `/`

- Document title: "Shop".
- A heading (level 1) "Products".
- A list with the accessible name "Products" holding one item per product, in the order of the
  starting data. Each item holds a link whose accessible name is exactly the product's name and
  which goes to `/p/ID` (for example `/p/3`), followed by the price.
- When the browser has to wait for `listProducts`, the heading is shown with the text
  "Loading products..." in place of the list.

## A product page: `/p/:id`

- Document title: "NAME | Shop", for example "Steel Kettle | Shop".
- A link "All products" that goes to `/`.
- A heading (level 1) with the product's name.
- The price and the description, as text.
- A button "Add to basket". Each press adds 1 to the basket count. In the page as sent by the
  server the button is disabled; it becomes enabled once the browser has taken the page over.
- A region (`role="region"`) with the accessible name "Supplier", holding a heading (level 2)
  "Supplier", the supplier's name, and the text "Based in CITY", for example "Based in Sheffield".
- A navigation (`role="navigation"`) with the accessible name "Other products" holding a link for
  every other product (all products except this one), in the order of the starting data. Each
  link's accessible name is exactly that product's name and it goes to `/p/ID`.
- When the browser has to wait for `getProduct`, the page shows "All products", the text
  "Loading product..." and nothing else of the product. When it has the product but has to wait for
  `getSupplier`, the product is shown in full and the region "Supplier" holds the heading and the
  text "Loading supplier...".

## A product that does not exist

- `/p/ID` for an id with no product is sent with the HTTP status 404.
- Document title: "Not found | Shop".
- A heading (level 1) "Product not found" and a link "All products" that goes to `/`.

## Drawn on the server

- Opening any address directly (typing it, reloading, or following it from elsewhere) gets a page
  the server has drawn completely before sending it: the product list with all four products, or
  the product with its supplier. The page as sent never contains "Loading products...",
  "Loading product..." or "Loading supplier...". Everything in it can be read even with scripts
  turned off.
- The answers the server used are sent along with the page, so the browser does not repeat those
  calls when it takes over.
- After the browser has taken over, following the links ("Shop", "All products", the product links)
  changes the address and the page without loading a new document. The browser's Back and Forward
  buttons move between the pages visited.
