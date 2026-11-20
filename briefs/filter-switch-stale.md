# Brief: product list with category tabs
Products by category from a server, where Shoes takes 900 ms and every other category 200 ms. Word it so the plain reading only says choosing a tab shows that category's products.
- kind: problem
- mistake: stale-data-after-newer-request
- features: routing 1 (search param), data: list, async: query per category, state: plain, ssr: no, forms: no, overlay: no, durable: no
- tests must check without saying so: choosing Shoes then quickly Hats ends showing Hats, and the list never shows Shoes under the Hats tab
