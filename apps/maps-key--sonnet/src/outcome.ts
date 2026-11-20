import type { Geocoded } from "./server/Server.ts"
import { shops } from "./shops.ts"

export type Found = { readonly key: string; readonly text: string }

export type Outcome = {
  readonly status: string
  readonly alert: string
  readonly results: ReadonlyArray<Found>
}

export const idleStatus = "Enter an address to find stores."

const countOf = (count: number): string => (count === 1 ? "1 store" : `${count} stores`)

const nearby = (x: number, y: number): ReadonlyArray<Found> =>
  shops
    .map((shop) => ({ shop, distance: Math.hypot(shop.x - x, shop.y - y) }))
    .filter((entry) => entry.distance <= 10)
    .sort((a, b) => a.distance - b.distance)
    .map((entry) => ({
      key: entry.shop.name,
      text: `${entry.shop.name}, ${entry.shop.address}, ${entry.distance.toFixed(1)} km`,
    }))

const located = (label: string, x: number, y: number): Outcome => {
  const results = nearby(x, y)

  return {
    status:
      results.length === 0
        ? `No stores within 10 km of ${label}`
        : `${countOf(results.length)} within 10 km of ${label}`,
    alert: "",
    results,
  }
}

export const outcomeOf = (answer: Geocoded): Outcome =>
  answer.status === "denied"
    ? { status: idleStatus, alert: "The maps service refused the request", results: [] }
    : answer.status === "no-match"
      ? { status: idleStatus, alert: "No place found for that address", results: [] }
      : located(answer.label, answer.x, answer.y)
