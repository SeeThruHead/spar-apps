# Article feed

A feed of articles, each with its author's name.

## The server

- `articles()` answers after 200 ms with these eight, in this order:

| id | title | authorId |
| --- | --- | --- |
| 1 | Typed routes | ada |
| 2 | Queries without waterfalls | grace |
| 3 | A store is a state machine | ada |
| 4 | Forms that validate | alan |
| 5 | One trace per click | grace |
| 6 | Server rendering | ada |
| 7 | The outbox | alan |
| 8 | Keyed lists | grace |

- `author(authorId)` answers after 200 ms with `{ name }`: `Ada Lovelace` for `ada`,
  `Grace Hopper` for `grace`, `Alan Turing` for `alan`.
- The server counts every call it answers (each `articles` and each `author`).

## The page

- A heading (level 1) "Articles".
- The feed page fetches the articles when it is shown and hands them to the list. The list draws
  one card per article, and each card gets its article and looks up its author's name.
- A list named "Articles" with one list item per article, in the server's order. Each item is an
  article (`role="article"`) named by its title, showing the title as a heading (level 2) and the
  text `By NAME`. Until the author's name is in, the card shows `By ...`.
- While the articles are loading, a status element with the text "Loading articles" is shown
  instead of the list.
- A status element named "Server calls" shows how many calls the server has answered so far, as a
  number.
- A button "Reload" fetches the articles again and shows the list again.
