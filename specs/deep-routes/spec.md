# Company handbook

A handbook browsed five levels deep: company, department, team, member, document. Each level is
part of the address and each level loads its own data from the server.

## Addresses

- `/` : the home page.
- `/c/:company`
- `/c/:company/d/:department`
- `/c/:company/d/:department/t/:team`
- `/c/:company/d/:department/t/:team/m/:member`
- `/c/:company/d/:department/t/:team/m/:member/doc/:doc`

Any other address shows a heading (level 1) "Not found".

## The server

Each call answers after 300 ms:

- `company(id)` gives `{ name }`: the id with its first letter in upper case (`acme` gives `Acme`).
- `department(id)` gives `{ name }`: likewise (`eng` gives `Eng`).
- `team(id)` gives `{ name }`: likewise.
- `member(id)` gives `{ name }`: likewise.
- `document(id)` gives `{ title, authorId }`: the title is the id with its first letter in upper
  case; the authorId is `ada` when the id starts with a letter from `a` to `m`, otherwise `grace`.
- `author(authorId)` gives `{ name }`: `Ada Lovelace` for `ada`, `Grace Hopper` for `grace`.

## The pages

- Home: a heading (level 1) "Handbook" and a link "Acme" to `/c/acme`.
- Every level below home is shown inside the level above it, so the document page shows five
  regions nested inside each other. Each level is a region (`role="region"`) with these names:
  "Company", "Department", "Team", "Member" and "Document".
- Each region shows a heading with what its call returned (the name, or the title for a document).
  Until its own call answers, the region shows a status element with the text "Loading" in place of
  the heading; the other regions do not wait for it.
- The "Document" region also shows the author: the text `Written by NAME`, and until the author is
  known a status element with the text "Loading author".
- Each region except "Document" has a link to one level below it:
  - Company: a link "Engineering" to department `eng`
  - Department: a link "Core team" to team `core`
  - Team: a link "Ada" to member `ada`
  - Member: links "Onboarding" to document `onboarding` and "Travel" to document `travel`
- A navigation region named "Breadcrumbs" lists a link for each level of the current address, in
  order, with the ids as their text (for example `acme`, `eng`, `core`).

## Loading

- Opening the document address directly must not take five round trips one after another. The five
  levels are independent and must all be on screen within 700 ms of the page starting. The author
  needs the document first, so it may take one more round trip (within 1000 ms in all).
- Going from one document to another in the same member keeps the four outer regions as they are:
  they do not show "Loading" again and their data is not asked for again.
