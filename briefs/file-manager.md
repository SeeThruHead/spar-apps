# Brief: file manager
A folder tree on the left and the open folder's files on the right (address /f/*path). Create folder, rename in a dialog, delete with confirmation, move a file with move up and move down buttons that keep keyboard focus on the moved row. Kept in memory.
- kind: good
- features: routing 1 (catch-all path), data: tree, async: none, state: plain, ssr: no, forms: yes, overlay: dialog, durable: no
- reaches: Router, Reactive.mapBy, Handle (focus after a move), Dialog, Form
