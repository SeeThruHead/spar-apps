# Brief: drawing pad with undo
A drawing pad of 32 by 32 cells; clicking a cell toggles it; Undo and Redo step back and forward. Word it so the plain reading stores a full copy of the grid for every change.
- kind: problem
- mistake: memory-growing-per-action
- features: routing 0, data: grid, async: none, state: plain with history, ssr: no, forms: no, overlay: no, durable: no
- tests must check without saying so: after 2,000 clicks the page's heap has grown by less than 2 MB (measured through the test's DevTools session)
