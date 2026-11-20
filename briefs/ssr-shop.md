# Brief: a shop drawn on the server

A small shop with a product list (/) and product pages (/p/:id), drawn on the server so the first
page arrives complete, then taken over by the browser. The list and each product come from a server
call (300 ms); a product page also shows its supplier, which needs the product first (another
300 ms). A Basket count in the header goes up with Add to basket. Moving between products in the
browser loads only what is new.

- kind: good
- features: routing 2, data: list and record, async: queries, one dependent, state: plain, ssr: yes, forms: no, overlay: no, durable: no
- reaches: Server.renderToStream, App.hydrate, Query staleAfter, Router.layerMemory
- tests must check: opening a product address shows the product and its supplier in the page as
  sent (no loading state); Add to basket works; going to another product shows its supplier
