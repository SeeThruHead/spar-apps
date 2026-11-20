# Brief: command palette
A page with a few actions (New file, Open settings, Toggle theme, Sign out) reachable from a command palette opened with Ctrl+K or a button: a dialog with a filter field, a list of matching commands, arrow keys to move, Enter to run, Escape to close, focus back on the opener. Running a command shows a toast.
- kind: good
- features: routing 0, data: list, async: none, state: plain, ssr: no, forms: no, overlay: dialog and toast, durable: no
- reaches: Overlay.modal, Events.onDocument for the shortcut, Toast, Listbox-like keyboard handling
