# Brief: people directory with hover cards
A directory of 200 people; hovering a name shows a card with details from a server (300 ms). Word it so the plain reading loads the card each time the pointer is over a name.
- kind: problem
- mistake: duplicate-requests-on-hover
- features: routing 0, data: list and record, async: query on intent, state: plain, ssr: no, forms: no, overlay: popover, durable: no
- tests must check without saying so: moving over the same name five times makes one server call, counted on the page
