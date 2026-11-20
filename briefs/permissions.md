# Brief: permissions matrix
Roles as columns (Viewer, Editor, Admin) and permissions as rows (10 of them), a checkbox per cell, Admin always has everything and cannot be unchecked, a Save button that sends the changed cells only to a server (400 ms) and a Discard button.
- kind: good
- features: routing 0, data: grid, async: command with answer, state: plain with draft, ssr: no, forms: yes, overlay: no, durable: no
- reaches: Checkbox, Store guard, UiState for the draft
