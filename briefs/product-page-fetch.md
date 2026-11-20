# Brief: product page
A product page that shows a product, its price, stock and three reviews, each from its own server call (300 ms each). Word it so the plain reading is that the page component calls the server when it appears and passes what it got to the parts below.
- kind: problem
- mistake: fetching-in-a-view
- features: routing 1, data: record and list, async: three independent loads, state: plain, ssr: no, forms: no, overlay: no, durable: no
- tests must check without saying so: all three loads start together, and nothing on the page waits for a load it does not show
