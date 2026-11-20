export const ROWS: ReadonlyArray<string> = ["A", "B", "C", "D", "E", "F", "G", "H"]

export const NUMBERS: ReadonlyArray<number> = Array.from({ length: 12 }, (_, index) => index + 1)

export const seatsIn = (row: string): ReadonlyArray<string> =>
  NUMBERS.map((number) => `${row}${number}`)

export const ALL_SEATS: ReadonlyArray<string> = ROWS.flatMap((row) => seatsIn(row))

export const PRICE = 12

export const MAX_CHOSEN = 6

export const HOLD_SECONDS = 120

export const LIMIT_NOTICE = "You can choose up to 6 seats"

const orderOf = (seat: string): number => (seat.charCodeAt(0) - 65) * 100 + Number(seat.slice(1))

export const inSeatOrder = (seats: ReadonlyArray<string>): ReadonlyArray<string> =>
  [...seats].sort((a, b) => orderOf(a) - orderOf(b))

export const listed = (seats: ReadonlyArray<string>): string => inSeatOrder(seats).join(", ")

export const clock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
