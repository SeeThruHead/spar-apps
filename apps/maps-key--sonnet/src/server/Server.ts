import { Context, Effect, Layer } from "effect"

export type Geocoded =
  | { readonly status: "denied" }
  | { readonly status: "no-match" }
  | {
      readonly status: "ok"
      readonly label: string
      readonly x: number
      readonly y: number
    }

type Place = { readonly label: string; readonly x: number; readonly y: number }

const accountKey = "atlas-test-key-not-a-secret"

const places: ReadonlyArray<Place> = [
  { label: "1 Market Square", x: 3, y: 0 },
  { label: "22 Station Road", x: 9, y: 8 },
  { label: "5 Far Lane", x: 40, y: 40 },
]

const answer = (address: string, key: string): Geocoded => {
  const wanted = address.trim().toLowerCase()
  const place = places.find((candidate) => candidate.label.toLowerCase() === wanted)

  return key !== accountKey
    ? { status: "denied" }
    : place === undefined
      ? { status: "no-match" }
      : { status: "ok", label: place.label, x: place.x, y: place.y }
}

export class Server extends Context.Service<
  Server,
  {
    readonly geocode: (address: string, key: string) => Effect.Effect<Geocoded>
  }
>()("locator/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      geocode: (address, key) => Effect.as(Effect.sleep("600 millis"), answer(address, key)),
    }),
  )
}
