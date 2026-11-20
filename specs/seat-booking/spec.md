# Cinema seat booking

A page for booking seats for one film showing. The visitor picks seats on a seat map, asks the
server to hold them, and pays before the hold runs out. There is no real backend: the server is a
set of calls, described below, that answer after a fixed delay. Nothing is kept across a reload; a
reload starts again from the beginning, with the seats loading.

## The hall

8 rows, `A` to `H` from top to bottom, of 12 seats each, numbered `1` to `12` from left to right:
96 seats. A seat is written as its row letter followed by its number, for example `A1`, `D12`.

Whenever seats are listed in a text, they are listed in seat order (row `A` first, then by number
within a row), separated by a comma and a space, for example `A3, A4, B10`, whatever order the
visitor chose them in.

A seat costs €12.00.

## The server

The server keeps its own idea of which seats are taken. At start it is:

- taken when the page loads: `A1`, `A2`, `C5`, `C6`, `C7`, `E10`, `F1`, `H12` (8 seats);
- `D7` and `D8`, which someone else books just after the page loads: the seat list the page
  receives still shows them free, but the server counts them as taken from the start.

Seats booked by the visitor are added to the server's taken seats. Seats the visitor holds are not
taken for the visitor; when a hold is released or expires those seats are free again.

Calls:

| Call | Answers after | Answer |
| --- | --- | --- |
| `loadSeats()` | 300 ms | The list of taken seats: `A1, A2, C5, C6, C7, E10, F1, H12`. |
| `holdSeats(seats)` | 500 ms | If none of `seats` is taken on the server: `{ ok: true, holdId }`, where `holdId` is `H-1` for the first hold, `H-2` for the second and so on. Otherwise `{ ok: false, taken }`, where `taken` lists every requested seat the server counts as taken. |
| `releaseHold(holdId)` | 200 ms | `{ ok: true }`. The seats count as free on the server from the moment of the call. |
| `pay(holdId, nameOnCard, cardNumber)` | 800 ms | `{ ok: true, reference }`, where `reference` is `BK-1001` for the first booking, `BK-1002` for the second and so on. The held seats become taken on the server. |

`loadSeats()` is called once, when the page opens.

## States

The booking is always in exactly one of these states: **choosing**, **holding**, **paying**,
**booked**, **expired**. It starts in **choosing**.

There are two addresses:

- `/` shows **choosing**.
- `/pay` shows **holding**, **paying**, **booked** and **expired**.

Opening `/pay` directly (or reloading on it) starts in **choosing** and goes to `/`.

## Choosing (`/`)

- A heading (level 1) "Choose your seats".
- Until `loadSeats()` answers, the text "Loading seats…" is shown and the seat map is not.
- A grid (`role="grid"`) with the accessible name "Seat map", with exactly 8 rows (`role="row"`),
  one per seat row, `A` first, and no header row. Each row starts with a row header
  (`role="rowheader"`) whose text is the row letter, followed by 12 cells (`role="gridcell"`), each
  holding one button for one seat, `1` first.
- Each seat button has the accessible name "Seat " followed by the seat, for example "Seat A1" and
  "Seat D12". A taken seat's button is disabled. A free seat's button has `aria-pressed="false"`,
  or `aria-pressed="true"` when the seat is chosen.
- A status element (`role="status"`) with the accessible name "Selection" whose text is
  `No seats chosen` when nothing is chosen, `1 seat: A3` for one seat, and for example
  `3 seats: A3, A4, B10` for more.
- A button "Hold seats", disabled while no seat is chosen.

### Picking seats

- Pressing a free seat that is not chosen chooses it; pressing a chosen seat unchooses it.
- At most 6 seats can be chosen. Pressing a seventh free seat chooses nothing and shows an alert
  (`role="alert"`) "You can choose up to 6 seats". The alert goes away as soon as a seat is
  unchosen.
- Pressing a taken seat does nothing.

### Holding seats

- "Hold seats" calls `holdSeats` with the chosen seats. While it waits, "Hold seats" and every seat
  button are disabled.
- If the answer is `ok: true`, the booking goes to **holding** at `/pay`, holding exactly the
  chosen seats. The hold lasts 2 minutes (120 000 ms) from the moment the answer arrives.
- If the answer is `ok: false`, the booking stays in **choosing** at `/`. Every seat in `taken`
  becomes taken on the map (disabled) and is unchosen; the other chosen seats stay chosen. An alert
  (`role="alert"`) says `Sorry, these seats were just taken: ` followed by the seats in `taken`,
  for example `Sorry, these seats were just taken: D7, D8`. The alert stays until a seat is pressed
  or "Hold seats" is pressed again.

## Holding (`/pay`)

- A heading (level 1) "Pay for your seats".
- The text `Seats: ` followed by the held seats, for example `Seats: A3, A4`.
- The text `Total: €` followed by 12.00 times the number of held seats with two decimals, for
  example `Total: €24.00`.
- A status element (`role="status"`) with the accessible name "Time left" showing the time left on
  the hold as minutes, a colon and two-digit seconds, counting down once a second: `2:00` when the
  hold starts, then `1:59`, `1:58` and so on down to `0:01`. Part seconds are rounded up.
- A form with the accessible name "Payment" holding a text field "Name on card", a text field
  "Card number" and a button "Pay".
- A button "Release seats".

### Paying

- "Pay" checks the form first. Name on card is required (spaces alone do not count). Card number
  must be exactly 16 digits once spaces are removed; any other character makes it wrong. A problem
  is shown in an alert (`role="alert"`) inside the form: "Name on card is required" or
  "Card number must be 16 digits". Both show when both are wrong. With a problem nothing is sent
  and the booking stays in **holding**.
- A valid "Pay" calls `pay` with the hold id, the name on card and the card number, and the
  booking goes to **paying**: the text "Processing payment…" is shown, and "Pay" and
  "Release seats" are disabled. From this moment the hold can no longer expire: the countdown
  stops where it is.
- When `pay` answers, the booking goes to **booked**.

### Releasing

- "Release seats" calls `releaseHold` with the hold id and, without waiting for the answer, goes
  back to **choosing** at `/` with no seats chosen. The released seats are free on the map.

### Expiry

- When the 2 minutes run out in **holding**, the booking goes to **expired**. The held seats are
  free again. Whatever was typed in the form is dropped.

## Booked (`/pay`)

- A heading (level 1) "Booked".
- The text `Booking reference: ` followed by the reference, for example
  `Booking reference: BK-1001`.
- The text `Seats: ` followed by the booked seats.
- A button "Book more seats" that goes back to **choosing** at `/` with no seats chosen. The booked
  seats are now taken on the map (disabled). The seat list is not loaded again.

## Expired (`/pay`)

- A heading (level 1) "Hold expired".
- The text "Your hold ran out after 2 minutes and the seats were released."
- A button "Choose again" that goes back to **choosing** at `/` with no seats chosen. The seats
  that were held are free on the map.
