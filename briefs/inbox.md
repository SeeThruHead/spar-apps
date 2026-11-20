# Brief: inbox
A mail inbox: a list of messages and a message page (/ and /m/:id), unread counts per folder (Inbox, Archive), mark read on open, archive and undo archive from a toast. Messages come from a server with 300 ms delays; archiving goes to the server and must survive a reload while waiting.
- kind: good
- features: routing 2, data: list and record, async: queries and an outbox, state: plain, ssr: no, forms: no, overlay: toast, durable: yes
- reaches: Query, Router, Outbox, Toast, Store.layerDurable
