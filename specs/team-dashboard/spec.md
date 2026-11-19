# Team dashboard

The page a signed-in person lands on. It shows five panels of data from the server.

## The server

Each call answers after 300 ms:

- `me()` gives `{ name: "Ada Lovelace", teamId: "core" }`.
- `team(teamId)` gives `{ name: "Core team", members: 7 }` for `core`.
- `notifications()` gives `{ unread: 4 }`.
- `billing()` gives `{ plan: "Team", renews: "1 March" }`.
- `activity()` gives `{ items: ["Deployed api", "Merged the router", "Closed 3 tickets"] }`.

## The page

- A heading (level 1) "Dashboard".
- When the page opens it loads the signed-in person, then their team, then the notifications, then
  billing, then the recent activity.
- Five regions (`role="region"`):
  - "Profile": the text `Signed in as Ada Lovelace`.
  - "Team": the text `Core team, 7 members`.
  - "Notifications": the text `4 unread`.
  - "Billing": the text `Team plan, renews 1 March`.
  - "Activity": a list with the three items.
- A region whose data has not arrived shows a status element with the text "Loading" in place of its
  content.
- A status element named "Dashboard state" says `Loading dashboard` until all five panels have their
  data, then `Dashboard ready`.
- A button "Refresh" loads everything again; the state goes back to `Loading dashboard` and then to
  `Dashboard ready`.
