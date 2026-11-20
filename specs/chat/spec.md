# Chat room

One chat room: a list of messages and a box for writing new ones. The person using the page is
called "You". There is no real backend: the server is described below as calls that answer after
a fixed delay, and it lives in the page's memory, so it starts over every time the page loads.
The conversation itself is kept in the browser's `localStorage` and survives a reload.

## Starting data

When nothing is saved yet, the room holds three messages, oldest first:

| Author | Text |
| --- | --- |
| Mira | Morning, everyone. |
| Tomas | Coffee is ready in the kitchen. |
| Mira | Standup in ten minutes. |

These are messages from others: they have no status and no buttons.

## The page

- A heading (level 1) "Chat room".
- A message log: an element with `role="log"` and the accessible name "Messages". The log element
  itself is the scrolling box: it is exactly 240 px tall and scrolls vertically when its content is
  taller. Inside it is a list with one list item (`role="listitem"`) per message, oldest at the top,
  newest at the bottom. Each message is at least 32 px tall.
- Each list item shows, in this order: the author's name ("You" for the person's own messages),
  the message text, and, for the person's own messages only, a status word: `Sending`, `Sent` or
  `Failed`. A `Failed` message also has a button "Retry" inside its list item. No other message has
  a button.
- Below the log, a form with the accessible name "Send message" holding a text field "Message" and a
  button "Send".

## The server

### Sending: `send(text)`

- Answers after **500 ms**, either with success or with a failure.
- The server numbers the `send` calls it receives, starting at 1 when the page loads. Calls 3, 6, 9,
  … (every third call) fail; all other calls succeed. A retry is a new `send` call and is numbered
  like any other.

### Incoming messages: a stream

- The server pushes a message from someone else **2000 ms** after the page loads, and then another
  one every **2000 ms**, for as long as the page is open.
- The messages come in this order, and after the fourth the order starts again from the first:

| # | Author | Text |
| --- | --- | --- |
| 1 | Tomas | Has anyone seen the release notes? |
| 2 | Mira | They are in the shared folder. |
| 3 | Priya | Thanks, found them. |
| 4 | Tomas | Lunch at noon? |

- Each pushed message is added at the bottom of the list as soon as it arrives.

## Sending a message

- Submitting the form (the "Send" button, or Enter in the "Message" field) takes the field's text
  with spaces trimmed from both ends. If nothing is left, nothing happens.
- Otherwise the message is added at once at the bottom of the list with the author "You" and the
  status `Sending`, a `send` call is made for it, the "Message" field is emptied and keeps focus.
  The person can send more messages straight away, without waiting for earlier ones.
- When the call succeeds the status becomes `Sent`. When it fails the status becomes `Failed` and a
  "Retry" button appears in that message's list item.
- "Retry" removes the button, sets the status back to `Sending` and makes a new `send` call for the
  same text, which ends in `Sent` or `Failed` as above. The message keeps its place in the list; it
  does not move to the bottom.

## Keeping the newest in view

- The log counts as "at the bottom" when it is scrolled to within 40 px of its end.
- When a message is added (an incoming one or one of the person's own), and the log was at the
  bottom just before, the log scrolls to its very end so the new message is fully visible.
- When the person has scrolled up (the log is not at the bottom), incoming messages are added
  without moving the log at all.
- Sending one's own message always scrolls the log to its very end, even when the person had
  scrolled up.
- When the page opens, the log is scrolled to its very end.

## Keeping the conversation

- The whole list (every message, its author, text, and for own messages its status) is saved in
  `localStorage` under the key `chat-room.v1` every time it changes.
- When the page loads it shows the saved list in the same order. `Sent` and `Failed` messages come
  back unchanged (a `Failed` one with its "Retry" button). A message that was still `Sending` when
  the page was left comes back as `Failed`, with a "Retry" button.
- If nothing is saved under that key, or what is saved cannot be read as a saved conversation, the
  page starts with the starting data.
- The text in the "Message" field is not kept.
