# Team wiki

A small wiki split into spaces. Each space has a sidebar listing its pages, and each page has a
title and a body. There is no real backend: the server is two calls, described below, that answer
after a delay. Every address must work when opened directly (typed into the address bar or
reloaded), not only when reached by clicking.

## Addresses

| Address | Shows |
| --- | --- |
| `/` | The home screen |
| `/space/SPACE` | The space screen for space SPACE, with no page chosen |
| `/space/SPACE/page/PAGE` | The space screen for space SPACE, showing page PAGE |

SPACE and PAGE are the ids from the data below (for example `/space/eng/page/deploys`).

## Server data

Two spaces, in this order:

| Space id | Name | Pages (id: title), in this order |
| --- | --- | --- |
| `eng` | Engineering | `onboarding`: Onboarding, `deploys`: Deploying, `oncall`: On-call rota |
| `design` | Design | `brand`: Brand colours, `icons`: Icon set |

Page bodies:

| Space | Page | Body |
| --- | --- | --- |
| `eng` | `onboarding` | Start by reading the setup guide and asking for repository access. |
| `eng` | `deploys` | Deploys go out every Tuesday and Thursday after the checks pass. |
| `eng` | `oncall` | Each engineer is on call for one week in turn. |
| `design` | `brand` | Our primary colour is deep teal; use it sparingly. |
| `design` | `icons` | All icons are drawn on a 24 pixel grid. |

## Server calls

Both calls answer after **300 ms**. Neither ever fails other than as described.

- `getSpace(spaceId)` answers with `{ id, name, pages: [{ id, title }, …] }` for a known space (pages
  in the order above), or with `null` for an unknown space id.
- `getPage(spaceId, pageId)` answers with `{ id, title, body }` for a known page of that space, or
  with `null` when the space or the page is unknown.

## Always shown

On every screen:

- A heading (level 1) "Team wiki".
- A navigation landmark with the accessible name "Spaces" holding one link per space, in order:
  "Engineering" (to `/space/eng`) and "Design" (to `/space/design`). The space list is part of the
  app and needs no server call.

## Home screen (`/`)

Below the parts that are always shown, the text "Pick a space."

## Space screen

The space screen loads its space with `getSpace(SPACE)`.

- While `getSpace` has not answered, the space screen shows only a status element
  (`role="status"`) with the text "Loading space…" (with a single ellipsis character `…`).
- If it answers `null`, the space screen shows only the text "Space not found".
- Once the space has loaded, the "Loading space…" status goes away and the space screen shows two
  parts side by side: the sidebar and the page area.

### Sidebar

A navigation landmark with the accessible name "Space pages" holding:

- A heading (level 2) with the space's name, for example "Engineering".
- One link per page of the space, in order, whose text is the page's title and which goes to
  `/space/SPACE/page/PAGE`. The link for the page currently shown has `aria-current="page"`; no other
  link in the sidebar has `aria-current`.

### Page area

A region (`role="region"`) with the accessible name "Page".

- On `/space/SPACE` (no page chosen) it shows the text "Pick a page from the sidebar."
- On `/space/SPACE/page/PAGE` the page area loads the page with `getPage(SPACE, PAGE)`. While that
  call has not answered it shows a status element (`role="status"`) with the text "Loading page…".
  When it answers it shows a heading (level 2) with the page's title followed by a paragraph with
  the page's body. If it answers `null` it shows the text "Page not found" instead.

## Moving around

- Clicking a page link in the sidebar goes to that page's address. The space stays as it is: the
  sidebar remains on screen and "Loading space…" does not appear. Only the page area changes,
  showing "Loading page…" and then the new page.
- Clicking a link in the "Spaces" navigation goes to that space's address and loads that space as
  described above.
- Only the answer for the address currently shown is ever displayed. If the address changes before
  an earlier call answers, that earlier answer is ignored.
- The browser's back and forward buttons move between visited addresses and show the right screen.
