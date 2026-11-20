# Live poll

A one-question poll with four options. A person votes once; the results are shown as a bar chart
that is kept up to date by a stream of results from the server. There is no real backend: the
server is simulated inside the page as the calls and the stream described below, each answering
after the stated delay.

## Starting data

The question is "Which language should the team learn next?". The options, always in this order,
and the server's starting vote counts:

| Option | Votes |
| --- | --- |
| Rust | 9 |
| Go | 6 |
| Elixir | 4 |
| Zig | 2 |

The starting total is 21 votes. Nobody using the page has voted yet.

## The server

A person is one browser: the server recognises a person who comes back in the same browser.

- **Vote call** `castVote(option)`: answers after **300 ms**.
  - If this person has not voted before, the server adds one vote to that option, remembers that
    this person voted, and answers `accepted`.
  - If this person has already voted, nothing changes on the server and it answers `refused`.
- **Results stream**: sends the current counts of all four options. The first message arrives
  **1000 ms** after the page opens, then one message every **1000 ms** for as long as the page is
  open. A vote accepted by the server is included in every message sent after it was accepted.

The server's counts and the record of who has voted survive reloading the page in the same
browser, just as a real server would keep them. The page also remembers, across reloads, that this
person voted and which option they chose.

## The page

- A heading (level 1) "Live poll".
- A heading (level 2) with the question text "Which language should the team learn next?".
- Four buttons, in option order: "Vote for Rust", "Vote for Go", "Vote for Elixir",
  "Vote for Zig".
- A status element (`role="status"`) with the accessible name "Your vote" (see Voting).
- A heading (level 2) "Results".
- A status element (`role="status"`) with the accessible name "Total votes".
- A list with the accessible name "Results" (see Results).

## Voting

The page is always in one of three states: not voted, voting, voted.

| State | "Your vote" text | Vote buttons |
| --- | --- | --- |
| not voted | `You have not voted yet.` | enabled |
| voting | `Sending your vote…` | all four disabled |
| voted | `You voted for OPTION.` | enabled |

OPTION is the option name, for example `You voted for Rust.`

- Pressing "Vote for OPTION" moves to voting and calls `castVote(OPTION)`.
- When the answer is `accepted`, the page moves to voted with that option.
- When the answer is `refused`, the page moves to voted, keeping the option the person voted for
  first, and shows an alert (`role="alert"`) with the text
  `You have already voted. Only your first vote counts.` The alert stays until a vote button is
  pressed again.
- Pressing a vote button removes any alert that is showing.
- Pressing a vote button never changes the results directly; the results change only when a stream
  message arrives.
- After a reload, a person who has voted starts in the voted state with the option they chose.

## Results

- Until the first stream message arrives, "Total votes" shows `Waiting for results…` and the
  "Results" list has no items.
- After each stream message, "Total votes" shows `N votes` (`1 vote` when N is 1), where N is the
  sum of the four counts, and the list has four items, in option order. Each item's text is
  `OPTION: COUNT votes, PERCENT%` (`1 vote` when COUNT is 1), for example `Rust: 9 votes, 43%`.
- Each item also holds a bar: an element with `role="meter"`, the option name as its accessible
  name, `aria-valuemin="0"`, `aria-valuemax="100"`, `aria-valuenow` equal to the item's PERCENT,
  and a visible width proportional to PERCENT. The bar has no text of its own.
- PERCENT is a whole number. The four percentages always add up to exactly 100. They are worked
  out like this: take each option's exact share `COUNT × 100 ÷ N`, round every share down, then
  add 1 to the options with the largest left-over fractions, one each, until the four add up to
  100. When two left-over fractions are equal, the option earlier in the order gets the 1 first.

With the starting data, the first message shows:

| Item text | Bar value |
| --- | --- |
| `Rust: 9 votes, 43%` | 43 |
| `Go: 6 votes, 29%` | 29 |
| `Elixir: 4 votes, 19%` | 19 |
| `Zig: 2 votes, 9%` | 9 |

and "Total votes" shows `21 votes`.
