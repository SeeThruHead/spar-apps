# Issue tracker

Issues of a project, with a filtered list and one page per issue. The data comes from a server.
There is no real server: it is a set of calls kept in the page's memory that answer after a delay.
Its data starts as described below each time the page is loaded and keeps every change until the
page is reloaded.

The signed-in user is always **Ada**.

## Starting data

Two projects, known to the page itself (no server call is needed to know them):

| Key | Name |
| --- | --- |
| `web` | Web app |
| `api` | API |

People who can be assigned: `ada` shown as "Ada", `grace` shown as "Grace", `alan` shown as "Alan".
Labels: `bug`, `feature`, `docs`. Every issue has exactly one label.

Issues of project `web` (ids are per project):

| Id | Title | State | Label | Assignee | Sub-task of |
| --- | --- | --- | --- | --- | --- |
| 1 | Login button does nothing | open | bug | ada | |
| 2 | Add dark mode | open | feature | grace | |
| 3 | Write setup guide | closed | docs | alan | |
| 4 | Dark mode: pick colours | open | feature | grace | 2 |
| 5 | Dark mode: toggle in settings | closed | feature | ada | 2 |
| 6 | Crash on empty search | open | bug | (nobody) | |
| 7 | Release checklist | open | docs | ada | |
| 8 | Release checklist: tag version | closed | docs | ada | 7 |

Issues of project `api`:

| Id | Title | State | Label | Assignee | Sub-task of |
| --- | --- | --- | --- | --- | --- |
| 1 | Rate limit headers missing | open | bug | alan | |
| 2 | Document pagination | open | docs | grace | |

The sub-tasks of an issue are the issues that name it in "Sub-task of", ordered by id.

Comments, oldest first (all other issues have none):

- `web` issue 1: Grace: "I can reproduce this on Firefox." then Ada: "Looking into it."
- `web` issue 2: Alan: "Should it follow the system setting?"

## Server calls

Every call answers after **300 ms**.

- `listIssues(project, state, label, assignee)` answers with the issues of that project that match
  all three filters, ordered by id. `state` is `open`, `closed` or `all`; `label` is a label or
  "any"; `assignee` is a person key, `none` (nobody assigned) or "any".
- `getIssue(project, id)` answers with the issue, its comments, its sub-tasks (id, title, state) and
  its parent issue (id, title) if it is a sub-task, or answers "not found".
- `setIssueState(project, id, state)` with `state` `open` or `closed`. Reopening is always accepted.
  Closing is refused when the issue has at least one sub-task that is open; otherwise it is
  accepted. When accepted the server keeps the new state.
- `addComment(project, id, body)` answers with the new comment, whose author is Ada, and keeps it as
  the issue's last comment.

## Addresses

- `/` – the home page.
- `/p/PROJECT` – replaces the address with `/p/PROJECT/issues`.
- `/p/PROJECT/issues` – the issue list of the project, with filters in the address (see below).
- `/p/PROJECT/issues/ID` – one issue.

Going between these pages inside the app does not reload the document; the browser's back and
forward buttons work.

## Layout

The pages nest in three levels of layout.

1. **App shell**, on every page:
   - A banner holding a link "Issue tracker" to `/` and the text "Signed in as Ada".
   - A navigation landmark with the accessible name "Projects" holding the links "Web app" (to
     `/p/web/issues`) and "API" (to `/p/api/issues`).
2. **Project layout**, on every page under `/p/PROJECT`: a heading (level 1) with the project's
   name, for example "Web app". For a key that is not a known project the heading is
   "Project not found" and nothing else is shown below it.
3. **Issues layout**, on the list and on every issue page: a navigation landmark with the accessible
   name "Breadcrumb" holding a link "Issues" to `/p/PROJECT/issues` (no filters). On an issue page
   it is followed by the text "#ID", for example "#2".

The home page `/` shows, inside the app shell, a heading (level 1) "Projects" and the text
"Choose a project."

## Issue list

### Filters

A form with the accessible name "Filters" holding three selects. There is no submit button: changing
a select changes the address at once (as a new history entry) and the list loads again.

| Select | Options (label → value) | Default |
| --- | --- | --- |
| "State" | "Open" → `open`, "Closed" → `closed`, "All" → `all` | `open` |
| "Label" | "Any label" → (empty), "bug" → `bug`, "feature" → `feature`, "docs" → `docs` | Any label |
| "Assignee" | "Anyone" → (empty), "Ada" → `ada`, "Grace" → `grace`, "Alan" → `alan`, "Unassigned" → `none` | Anyone |

The filters live in the address as the search parameters `state`, `label` and `assignee`, always in
that order. A filter at its default is left out of the address. Examples:

- all defaults: `/p/web/issues`
- State "All": `/p/web/issues?state=all`
- State "All", Label "bug", Assignee "Ada": `/p/web/issues?state=all&label=bug&assignee=ada`
- Assignee "Unassigned" only: `/p/web/issues?assignee=none`

Opening an address with these parameters (typed, reloaded or reached with back/forward) sets the
selects to match and lists accordingly. A parameter value that is not one of the options counts as
the default.

### The list

- Each time the address of the list changes (or the list page is opened), the list calls
  `listIssues` with the filters from the address. While it waits, the text "Loading issues…" is
  shown in place of the list and the count.
- When the answer arrives:
  - A status element (`role="status"`) with the accessible name "Issue count" whose text is
    "N issues", or "1 issue" when there is exactly one, for example "5 issues" or "0 issues".
  - A list with the accessible name "Issues", one item per issue in the answer's order. Each item
    shows "#ID", a link whose text is the issue's title and which goes to `/p/PROJECT/issues/ID`,
    the state as "Open" or "Closed", the label, and the assignee's name or "Unassigned".
  - When there are no issues, the list is not shown and the text "No issues match these filters."
    is shown instead.

## Issue page

- Each time an issue page is opened it calls `getIssue`. While it waits, the text "Loading issue…"
  is shown below the breadcrumb.
- If the answer is "not found": a heading (level 2) "Issue not found" and nothing else.
- Otherwise:
  - A heading (level 2) with the issue's title.
  - A status element (`role="status"`) with the accessible name "Issue state" whose text is "Open"
    or "Closed".
  - The text "Label: LABEL", for example "Label: bug".
  - The text "Assignee: NAME", or "Assignee: Unassigned" when nobody is assigned.
  - If the issue is a sub-task: the text "Sub-task of " followed by a link whose text is the parent
    issue's title, going to the parent's issue page.
  - A button "Close issue" when the issue is open, or "Reopen issue" when it is closed.
  - A heading (level 3) "Sub-tasks", then either a list with the accessible name "Sub-tasks" with one
    item per sub-task (a link whose text is the sub-task's title, going to its issue page, followed
    by its state "Open" or "Closed"), or the text "No sub-tasks." when there are none.
  - A heading (level 3) "Comments", then either a list with the accessible name "Comments" with one
    item per comment, oldest first, whose text is "AUTHOR: BODY" (for example
    "Grace: I can reproduce this on Firefox."), or the text "No comments yet." when there are none.
  - A form with the accessible name "Add comment" holding a multi-line text field "Comment" and a
    button "Post comment".

### Changing the state

The change is shown before the server answers.

- Pressing "Close issue" (or "Reopen issue") at once sets the "Issue state" text to the new state,
  turns the button into "Reopen issue" (or "Close issue") and disables it, and calls
  `setIssueState`. Any message from an earlier refusal disappears.
- When the server accepts, the button is enabled again and the new state stays. The issue list
  shows the new state from then on.
- When the server refuses, the state text and the button go back to what they were before, the
  button is enabled again, and an alert (`role="alert"`) shows
  "Could not close #ID: it has open sub-tasks." (for example "Could not close #2: it has open
  sub-tasks."). The alert stays until the next state change on this page or until the page is left.

### Commenting

- Pressing "Post comment" with a comment that is empty or only spaces shows an alert
  (`role="alert"`) "Comment cannot be empty" and calls nothing.
- Otherwise it disables "Post comment" and calls `addComment` with the text. When the answer
  arrives, the comment is added as the last item of the "Comments" list (the list appears if it was
  absent and "No comments yet." disappears), the field is emptied and the button enabled again.
