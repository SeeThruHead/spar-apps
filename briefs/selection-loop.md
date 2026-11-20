# Brief: map of stores with a selected store
A list of stores and a selected store whose details load from a server (300 ms); choosing a store selects it and loads it, and when the details arrive the selection is updated with them. Word it so the plain reading reloads whenever the selection changes.
- kind: problem
- mistake: effect-loop
- features: routing 0, data: list and record, async: query, state: plain, ssr: no, forms: no, overlay: no, durable: no
- tests must check without saying so: choosing one store makes exactly one server call, counted by the server and shown on the page
