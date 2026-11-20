# Brief: toolbar with menus
A toolbar with three menus (File, Edit, View) and an app store of documents. Word it so the plain reading puts which menu is open and the hovered item into the app's store.
- kind: problem
- mistake: ui-state-in-a-store
- features: routing 0, data: list, async: none, state: plain, ssr: no, forms: no, overlay: menu, durable: yes
- tests must check without saying so: after a reload no menu is open; opening a menu does not add an entry to what is saved on the device
