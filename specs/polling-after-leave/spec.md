# Build status

A small site with two pages: a Builds page that keeps checking a build server for the status of
running builds, and an About page. There is no real backend: the build server is a single call,
described below, kept in the page's memory. Reloading the browser page starts the server afresh.

## Addresses

| Address | Page |
| --- | --- |
| `/` | Builds |
| `/about` | About |

Moving between the pages happens inside the app, without reloading the browser page.

## On every page

- A navigation landmark with the accessible name "Main" holding two links: "Builds" (to `/`) and
  "About" (to `/about`). The link for the page being shown has `aria-current="page"`; the other
  link has no `aria-current`.
- A footer (`contentinfo` landmark) holding a status element (`role="status"`) with the accessible
  name "Server calls". Its text is the number of times `getBuilds` has been called since the
  browser page was loaded, as a plain number, for example `0` or `7`. A call counts as soon as it
  is made, not when it answers. The footer always shows the current number.

## The build server

One call, `getBuilds()`. The server counts its calls: the first call is call 1, the next call 2, and
so on. Every call answers **200 ms** after it is made with the list of builds below, always in this
order. The status of each build depends on the number N of the call being answered:

| Build | Project | Status |
| --- | --- | --- |
| `#101` | `web-frontend` | `Running` when N is 1 or 2; `Passed` when N is 3 or more |
| `#102` | `api-server` | `Running` when N is 1 to 4; `Failed` when N is 5 or more |
| `#103` | `docs-site` | `Running` always |

So call 1 answers with three running builds, call 3 with two (`#101` has passed), and call 5 with
one (`#102` has failed).

## Builds page (`/`)

- A heading (level 1) "Builds".
- When the Builds page appears, it calls `getBuilds()` right away, and then calls it again once
  every 1000 ms.
- Until the first answer arrives, the page shows the text "Loading builds…" (ending in the single
  character `…`) and no table.
- Once an answer has arrived, the "Loading builds…" text is gone and the page shows:
  - A table with the accessible name "Builds". Its header cells are "Build", "Project" and
    "Status". One row per build, in the order given by the server, with the build (for example
    `#101`), its project and its status (`Running`, `Passed` or `Failed`).
  - A status element (`role="status"`) with the accessible name "Running builds" whose text is the
    number of builds in the table whose status is `Running`, as a plain number, for example `3`.
- Each new answer replaces what the table and the "Running builds" number show.

## About page (`/about`)

- A heading (level 1) "About".
- A paragraph with the text "This site shows the status of running builds."
- The About page makes no calls of its own.
