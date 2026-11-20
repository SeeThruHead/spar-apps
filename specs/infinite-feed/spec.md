# Infinite feed

A feed of 500 posts that are fetched from a server 20 at a time, and a page for each post. There is
no real backend: the server is two calls, described below, that answer from data held in the page
after a delay.

## Data

There are exactly 500 posts with ids `1` to `500`, in that order. Post N has:

- title `Post N` (for example `Post 7`)
- body `This is the body of post N.` (for example `This is the body of post 7.`)

## Server calls

- `getPosts(page)`: `page` is a whole number starting at `1`. Answers after **250 ms** with
  `{ posts, hasMore }`, where `posts` is the posts with ids `(page - 1) × 20 + 1` to `page × 20`
  (20 posts, in id order) and `hasMore` is `true` when `page` is less than `25` and `false` for
  page `25`. Page 1 is posts 1–20, page 2 is posts 21–40, page 25 is posts 481–500.
- `getPost(id)`: answers after **250 ms** with the post with that id, or with nothing when there is
  no such post.

Neither call ever fails.

## Pages

There are two addresses:

- `/` – the feed.
- `/posts/N` – the page for post N (for example `/posts/25`).

The document itself scrolls; there is no inner scrolling area.

## The feed (`/`)

- A heading (level 1) "Feed".
- A status element (`role="status"`) with the accessible name "Loaded posts" whose text is
  `COUNT posts loaded`, where COUNT is how many posts are in the list, for example
  `20 posts loaded`. Before the first page has arrived it reads `0 posts loaded`.
- A list with the accessible name "Posts". It has one list item per loaded post, in id order. Each
  item holds a link whose accessible name is the post's title (for example "Post 7") and which goes
  to `/posts/N`, and under it the post's body as text. Each list item is at least 80 pixels tall.
- After the list:
  - while a `getPosts` call is waiting for its answer, the text `Loading posts…`;
  - while more posts remain (no answer with `hasMore: false` has arrived yet), a button
    "Load more". It is disabled while a `getPosts` call is waiting for its answer;
  - once an answer with `hasMore: false` has arrived, the text `No more posts` instead of the button.

### Loading pages

- When the feed is first opened, page 1 is requested at once.
- Pressing "Load more" requests the next page (page 2 after page 1, and so on).
- Whenever the end of the list (the area holding the "Load more" button) is in view, no `getPosts`
  call is waiting and more posts remain, the next page is requested without any click.
- At most one `getPosts` call is waiting at any time, and each page is requested only once.
- When a page arrives, its 20 posts are added to the end of the list and the count goes up by 20.
  Nothing else in the list changes and the scroll position is kept.

So, with a 720-pixel-high window: on opening the feed, exactly 20 posts are loaded and the count
stays at `20 posts loaded` until the user scrolls to the end or presses "Load more". Getting all 500
posts takes 25 pages.

## A post (`/posts/N`)

- While `getPost` is waiting for its answer, the text `Loading post…`.
- Then a heading (level 1) with the post's title (for example "Post 25") and the post's body as
  text.
- If there is no post with that id (for example `/posts/999`), a heading (level 1)
  "Post not found" instead.
- Always a link "Back to feed" that goes to `/`.

## Going back to the feed

Leaving the feed for a post and then returning to it – either with the browser's back button or
with the "Back to feed" link – shows the feed exactly as it was left:

- every page that was loaded is still in the list, the count shows the same number at once, and no
  page is requested again;
- the document is scrolled to the same position as when the post's link was followed;
- loading carries on from the next page as before.

Opening `/` fresh (reloading the browser page) starts again from nothing and loads page 1.
