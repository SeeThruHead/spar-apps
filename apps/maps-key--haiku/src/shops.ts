import type { Placed } from "./atlas.ts"

export type Shop = {
  readonly name: string
  readonly address: string
  readonly x: number
  readonly y: number
}

export type Listed = {
  readonly key: string
  readonly text: string
  readonly distance: number
}

export const shops: ReadonlyArray<Shop> = [
  { name: "Harbour Street", address: "2 Harbour Street", x: 0, y: 0 },
  { name: "Old Mill", address: "14 Mill Lane", x: 3, y: 4 },
  { name: "Northgate", address: "80 North Road", x: 0, y: 10 },
  { name: "Riverside", address: "7 River Walk", x: 6, y: 8 },
  { name: "Eastfield", address: "31 East Avenue", x: 12, y: 5 },
]

export const nearby = (place: Placed): ReadonlyArray<Listed> =>
  shops
    .map((shop) => {
      const distance = Math.sqrt((place.x - shop.x) ** 2 + (place.y - shop.y) ** 2)

      return {
        key: shop.name,
        text: `${shop.name}, ${shop.address}, ${distance.toFixed(1)} km`,
        distance,
      }
    })
    .filter((listed) => listed.distance <= 10)
    .sort((a, b) => a.distance - b.distance)
