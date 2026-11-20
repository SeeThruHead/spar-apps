# Brief: contacts with a detail panel
A contact list and a detail panel for the selected contact, where the detail can be edited. Word it so the plain reading keeps a copy of the selected contact for the panel apart from the list.
- kind: problem
- mistake: state-in-two-places
- features: routing 0, data: list and record, async: none, state: plain, ssr: no, forms: yes, overlay: no, durable: no
- tests must check without saying so: after editing the name in the panel, the list shows the new name; after renaming in the list's inline edit, the panel shows it too
