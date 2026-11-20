# Stopwatch with laps

A stopwatch with Start, Stop, Lap and Reset, and a list of laps. Everything is kept in the page's
memory; there is no server. The only outside input is the page's clock.

## The page

- A heading (level 1) "Stopwatch".
- A timer element (`role="timer"`) with the accessible name "Elapsed time" whose text is the elapsed
  time in the format described under "Time format". It starts as `00:00.00`.
- A status element (`role="status"`) with the accessible name "Stopwatch state" whose text is
  `Idle`, `Running` or `Stopped`. It starts as `Idle`.
- Four buttons, always present, with the accessible names "Start", "Stop", "Lap" and "Reset". A button
  that cannot be used in the current state is disabled (the `disabled` attribute), not hidden.
- A list (`role="list"`) with the accessible name "Laps", always present. It holds one list item per
  completed lap.
- While there are no laps the list is empty and the text "No laps yet" is shown next to it (not as a
  list item). Once there is at least one lap, "No laps yet" is not shown.

## Time format

- `MM:SS.hh`: minutes, a colon, seconds, a full stop, hundredths of a second.
- Seconds and hundredths always have two digits. Minutes have at least two digits and keep counting
  past 59 and past 99 (there are no hours): 61 minutes 5.5 seconds is `61:05.50`, 100 minutes is
  `100:00.00`.
- Hundredths are truncated, never rounded: 1 239 ms is `00:01.23`, 999 ms is `00:00.99`.
- The same format is used for the elapsed time and for every lap time.

## States

The stopwatch is always in exactly one of three states.

| State | Status text | Start | Stop | Lap | Reset |
| --- | --- | --- | --- | --- | --- |
| idle | `Idle` | enabled | disabled | disabled | disabled |
| running | `Running` | disabled | enabled | enabled | disabled |
| stopped | `Stopped` | enabled | disabled | disabled | enabled |

- "Start" in idle: goes to running, counting from `00:00.00`.
- "Start" in stopped: goes to running and continues from the elapsed time shown; the time spent
  stopped is not counted.
- "Stop" in running: goes to stopped. The elapsed time freezes at the exact time of the stop, shown in
  the time format. Stopping does not record a lap.
- "Lap" in running: records a lap (see "Laps"). The stopwatch keeps running.
- "Reset" in stopped: goes to idle, the elapsed time becomes `00:00.00` and all laps are removed.
- Any action not allowed in the current state does nothing, whether it comes from a button or a key.

## Elapsed time

- The elapsed time is the total time spent in the running state since the last reset (or since the
  page loaded).
- While running, the timer text is refreshed at least every 10 ms and always shows the elapsed time
  as of the moment it was refreshed, measured from the page's clock. It must stay correct even when
  the page's timers fire late or are skipped: after a delay, the next refresh shows the true elapsed
  time, not the number of refreshes multiplied by the interval.
- While idle or stopped the timer text does not change.

## Laps

- A lap's time is the running time since the previous lap was recorded, or, for the first lap, since
  counting started from `00:00.00`. Time spent stopped is not counted in any lap.
- Laps are numbered from 1 in the order they were recorded. The list shows them oldest first: Lap 1
  is the first item.
- Each list item's text is `Lap N`, a single space, the lap time, and, when the lap is marked, a
  single space and `Fastest` or `Slowest`. For example `Lap 2 00:01.20 Slowest`.
- Marks are shown only when there are at least two laps and their times are not all equal. Then
  exactly one lap is marked `Fastest` (the shortest time) and exactly one is marked `Slowest` (the
  longest time). When several laps share the shortest time, only the earliest of them is marked
  `Fastest`; likewise only the earliest of the laps sharing the longest time is marked `Slowest`.
- The marks are recomputed every time a lap is recorded.
- The lap currently in progress is not shown in the list.

## Keyboard

Keys are listened for on the whole document, wherever focus is.

- Space: in idle or stopped, does the same as "Start"; in running, does the same as "Stop".
- `L` or `l` (without Ctrl, Alt or Meta): in running, does the same as "Lap"; otherwise nothing.
- One press of Space toggles exactly once. In particular, when one of the four buttons has focus,
  Space must not also activate that button: with "Lap" focused while running, Space stops the
  stopwatch and records no lap.
