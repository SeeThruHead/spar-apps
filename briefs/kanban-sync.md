# Brief: board that syncs
A board of three columns whose moves are sent to a server (400 ms) through an outbox, with a connection switch on the page. While offline moves still work and are queued; when online they are sent in order; a move the server refuses (a card locked by someone else) is undone with a message.
- kind: good
- features: routing 0, data: lists, async: outbox, state: plain, ssr: no, forms: no, overlay: toast, durable: yes
- reaches: Outbox, Store.outbox, Events.online, Toast
