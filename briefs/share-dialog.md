# Brief: share dialog
A document page with a Share button that opens a share panel: a field for an email, a role select and a list of people with access, each removable. Word it so the plain reading describes the panel as appearing over the page, without the word dialog.
- kind: problem
- mistake: inaccessible-dialog
- features: routing 0, data: list, async: command with answer, state: plain, ssr: no, forms: yes, overlay: dialog, durable: no
- tests must check without saying so: the panel is a dialog with a name, focus moves into it, Tab stays inside, Escape closes it, focus returns to Share, and the page behind cannot be clicked
