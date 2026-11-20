# Brief: issue tracker
Issues in a project: /p/:project/issues with filters (state, label, assignee) in the address, /p/:project/issues/:id with comments and a status change, three levels of layout. Data from a server (300 ms); a status change is optimistic and rolls back with a message if the server refuses it (it refuses closing an issue with open sub-tasks).
- kind: good
- features: routing 3, data: list and record, async: queries and optimistic command, state: plain, ssr: no, forms: yes, overlay: no, durable: no
- reaches: Router.under, Query.patchedBy, Store.outbox, search params
