import { Context, Effect, Layer } from "effect"
import { accountKey } from "../atlas.ts"
import type { Answer } from "../atlas.ts"

type Place = { readonly label: string; readonly x: number; readonly y: number }

const places: ReadonlyArray<Place> = [
  { label: "1 Market Square", x: 3, y: 0 },
  { label: "22 Station Road", x: 9, y: 8 },
  { label: "5 Far Lane", x: 40, y: 40 },
]

const answerFor = (address: string, key: string): Answer => {
  const found = places.find((place) => place.label.toLowerCase() === address.trim().toLowerCase())

  return key !== accountKey
    ? { status: "denied" }
    : found === undefined
      ? { status: "no-match" }
      : { status: "ok", label: found.label, x: found.x, y: found.y }
}

export class Atlas extends Context.Service<
  Atlas,
  { readonly geocode: (address: string, key: string) => Effect.Effect<Answer> }
>()("locator/Atlas") {
  static readonly layer = Layer.succeed(Atlas, {
    geocode: (address: string, key: string) =>
      Effect.as(Effect.sleep("600 millis"), answerFor(address, key)),
  })
}
