# Brief: calendar
A month view (/2026/11) with previous and next month links, days as a grid, events per day from a server (300 ms), a dialog to add an event with a title and a time, and an event list for the selected day. Today is fixed at 19 Nov 2026 for the tests.
- kind: good
- features: routing 1 (year and month params), data: grid, async: query per month, state: plain, ssr: no, forms: yes, overlay: dialog, durable: no
- reaches: Router params as a Schema, Query keyed by month, Dialog, Form, grid keyboard navigation
