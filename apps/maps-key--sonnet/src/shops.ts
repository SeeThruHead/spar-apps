export type Shop = {
  readonly name: string
  readonly address: string
  readonly x: number
  readonly y: number
}

export const shops: ReadonlyArray<Shop> = [
  { name: "Harbour Street", address: "2 Harbour Street", x: 0, y: 0 },
  { name: "Old Mill", address: "14 Mill Lane", x: 3, y: 4 },
  { name: "Northgate", address: "80 North Road", x: 0, y: 10 },
  { name: "Riverside", address: "7 River Walk", x: 6, y: 8 },
  { name: "Eastfield", address: "31 East Avenue", x: 12, y: 5 },
]
