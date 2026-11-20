# Photo grid

A single page showing a grid of photos. Each photo has a like button and a like count. Likes are
sent to a server. There is no real backend: the server is a call made from the page that answers
after a delay, as described under "Server". Everything else is kept in the page's memory.

## Starting data

Six photos, in this order (the server starts with the same counts):

| Id | Title | Likes |
| --- | --- | --- |
| 1 | Harbor at dawn | 12 |
| 2 | Mountain lake | 30 |
| 3 | City lights | 7 |
| 4 | Desert road | 0 |
| 5 | Forest path | 19 |
| 6 | Snowy owl | 41 |

No photo is liked at the start.

## The page

- A heading (level 1) "Photos".
- A status element (`role="status"`) with the accessible name "Total likes" whose text is the sum of
  all six counts shown on the page, as a plain number. At the start it is `109`.
- A list with the accessible name "Photos", laid out as a grid, with one list item per photo in the
  order above. Each item holds, for its photo with title TITLE:
  - an image with the accessible name TITLE (the picture itself may be any plain colored block);
  - a heading (level 2) with the text TITLE;
  - a status element (`role="status"`) with the accessible name "Likes for TITLE" whose text is the
    photo's count as a plain number, for example `12`;
  - a button "Like TITLE" (for example "Like Harbor at dawn") with `aria-pressed="false"`.

## Liking

- Pressing "Like TITLE" shows the like at once, without waiting for the server: in the same moment
  the photo's count goes up by one, "Total likes" goes up by one, and the button gets
  `aria-pressed="true"` and becomes disabled.
- At the same moment the page sends the server a `like` call for that photo.
- A photo can be liked once; there is no unlike.
- Likes on different photos are independent: several can be pressed one after another without
  waiting, and each shows at once.

## Server

One call:

- `like(photoId)` — answers after **400 ms**.
  - The server counts the `like` calls it receives since the page loaded. It accepts every call
    except every fourth one (the 4th, 8th, 12th, …), which it refuses.
  - When it accepts, it adds one to that photo's count on the server and answers
    `{ ok: true, likes: N }`, where N is the photo's new count on the server.
  - When it refuses, it changes nothing on the server and answers
    `{ ok: false, reason: "Try again later" }`.
