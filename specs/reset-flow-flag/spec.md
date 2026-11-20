# Counter with a slow reset

A counter that goes up by one at a time and can be reset to zero. The count is kept in the page's
memory. Resetting goes through a server; there is no real backend, the server is the single call
described below, which answers after a delay.

## Starting data

- The count is `0`.
- The page is not resetting.

## The page

- A heading (level 1) "Counter".
- A status element (`role="status"`) with the accessible name "Count" whose text is the count as a
  plain number, for example `0`.
- A status element (`role="status"`) with the accessible name "Reset state" whose text is `Idle`
  when the page is not resetting and `Resetting` while it is.
- A button "Add one".
- A button "Reset".

Both buttons are always shown.

## The server

| Call | Sends | Answers | Delay |
| --- | --- | --- | --- |
| `reset` | nothing | `ok` | 2000 ms |

The call never fails.

## Behaviour

The page keeps two values: the count, and a `resetting` flag that says whether a reset is under way.

### Add one

- When "Add one" is pressed, the page checks the `resetting` flag.
- If `resetting` is set, nothing happens: the count does not change.
- Otherwise the count goes up by 1.

### Reset

Resetting happens in two steps.

1. **Reset.** When "Reset" is pressed, the page sets `resetting`, "Reset state" shows `Resetting`,
   and the page calls `reset` on the server. The count keeps showing its current value meanwhile.
2. **The reset finishes.** When the server answers `ok`, the count becomes `0`, the page clears
   `resetting`, and "Reset state" shows `Idle`.

After the reset has finished, "Add one" counts up from `0` again.
