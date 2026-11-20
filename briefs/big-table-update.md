# Brief: stock ticker table
A table of 5,000 stocks; every 200 ms one stock's price changes. Word it so the plain reading redraws the table from the full list each time.
- kind: problem
- mistake: unbounded-list-rerendered
- features: routing 0, data: large list, async: a stream, state: plain, ssr: no, forms: no, overlay: no, durable: no
- tests must check without saying so: one price change changes no more than a handful of DOM nodes (counted with a MutationObserver), and typing in a filter field stays responsive
