export const rowLetters: ReadonlyArray<string> = ["A", "B", "C", "D", "E", "F", "G", "H"]

export const seatNumbers: ReadonlyArray<number> = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

export const allSeats: ReadonlyArray<string> = rowLetters.flatMap((letter) =>
  seatNumbers.map((number) => `${letter}${number}`),
)

export const inOrder = (seats: ReadonlyArray<string>): ReadonlyArray<string> =>
  allSeats.filter((seat) => seats.includes(seat))

export const maxSeats = 6

export const seatPrice = 12

export const holdSeconds = 120
