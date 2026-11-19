# Cart and checkout

A cart, and a button that places the order.

## Starting data

The cart holds:

| Item | Price | Quantity |
| --- | --- | --- |
| Notebook | $12 | 1 |
| Pen | $3 | 2 |

## The server

`placeOrder({ lines, total })` answers after 800 ms with `{ number }`. The first order it receives
is number `1001`, the next `1002`, and so on. It keeps every order it receives.

## The page

- A heading (level 1) "Your cart".
- A list named "Cart" with one list item per line: the item's name, a status element named
  "ITEM quantity" (for example "Pen quantity") with the quantity, a button "Add one ITEM" and a
  button "Remove one ITEM". A line whose quantity reaches 0 leaves the cart.
- A status element named "Total" with the text `$N`, the sum of price times quantity (`$18` at the
  start).
- A form named "Checkout" with a text field "Email" and a button "Place order". The button is
  disabled while the order is being placed. Email must contain `@`; otherwise the alert
  "Email must contain @" and no order is placed. An empty cart places no order; the alert says
  "Your cart is empty".
- While the order is being placed, a status element named "Order state" says `Placing order`. When
  the server answers it says `Order NUMBER placed` (for example `Order 1001 placed`) and the cart is
  emptied.
- A region named "Server orders" shows what the server holds: a status element named
  "Orders received" with how many orders the server has received, and a list with one item per
  order, `Order NUMBER, $TOTAL`.
