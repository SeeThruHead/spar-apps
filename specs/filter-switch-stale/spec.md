# Product list

A shop page that lists products one category at a time. The products come from a server. There is
no real backend: the server is a single call that answers after a delay, described below.

## Server

One call: `getProducts(category)`, where `category` is `bags`, `hats` or `shoes`. It answers with
the list of product names for that category, in this order:

| Category | Answer | Delay |
| --- | --- | --- |
| `bags` | `Canvas Tote`, `Leather Backpack`, `Travel Duffel` | 200 ms |
| `hats` | `Wool Beanie`, `Straw Sun Hat` | 200 ms |
| `shoes` | `Trail Runner`, `Leather Boot`, `Canvas Sneaker`, `Suede Loafer` | 900 ms |

The call never fails. The page calls it every time a category is shown, including the first time
the page opens; nothing is remembered between calls.

## The page

- A heading (level 1) "Products".
- A tab list (`role="tablist"`) with the accessible name "Categories" holding three tabs
  (`role="tab"`), in this order: "Bags", "Hats", "Shoes". Exactly one tab is selected
  (`aria-selected="true"`); the others have `aria-selected="false"`.
- Below the tabs, either the loading message or the product list:
  - While the products for the selected tab are being fetched, a status element (`role="status"`)
    with the text "Loading products…" is shown and the product list is not on the page.
  - Once they have arrived, a list (`role="list"`) with the accessible name "Products" shows one
    list item (`role="listitem"`) per product, whose text is exactly the product name, in the order
    the server gave them. The loading message is then gone.

## Category in the address

- The selected category is kept in the search parameter `category` of the address, using the
  lowercase value: `/?category=bags`, `/?category=hats`, `/?category=shoes`.
- Opening the page with one of those values selects that tab and shows that category's products.
- Opening the page with no `category` parameter, or with any other value, selects "Bags".

## Choosing a tab

- Clicking a tab selects it, changes the address to that tab's `?category=` value, shows the loading
  message and asks the server for that category; when the answer arrives, the list shows that
  category's products.
- Each choice adds a history entry: the browser's Back button returns to the previously selected
  tab (address, selected tab and its products).
